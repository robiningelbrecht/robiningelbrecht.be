---
title: "How I created a Reddit bot with Laravel"
date: 2020-10-31T13:30:41Z
description: "How I built a Reddit bot with Laravel to share in-game photo mode pictures."
image: "./image-1.jpg"
---

So I’m really into gaming (obviously) and especially like the “[Photo mode](https://www.reddit.com/r/AssassinsCreedOdyssey/new/?f=flair_name%3A%22Photo+Mode%22)” a lot of [games](https://www.reddit.com/r/ghostoftsushimaphoto/new/?f=flair_name%3A%22Picture%22) [provide](https://www.reddit.com/r/GodofWar/new/?f=flair_name%3A%22Photo+Mode%22) these days. Plenty of these in-game pictures are shared on Reddit, which is great, but I was somewhat frustrated that most of them are scattered over dozens of subs. That’s why I came up with the idea to create a dedicated sub that centralizes all these pieces of art: [r/GamePhotoModePorn](https://www.reddit.com/r/GamePhotoModePorn/).

I wasn’t going to do this manually of course, so I started looking into the possibility of creating a *bot* that would do all the hard work for me.

![](./image-1.jpg)

---

## The boring part: research

The first thing I had to find out was if the Reddit submissions containing pictures had similarities or patterns. Developers thrive on patterns as they make our life easier. I started to scan several subs and noticed two patterns:

- Some subs had dedicated “[flairs](https://www.reddit.com/r/thelastofus/new/?f=flair_name%3A%22PT2+PHOTO+MODE%22)” for in-game pictures
- Others didn’t, but a lot of the submission titles contained the word “[screenshot](https://www.reddit.com/r/ghostoftsushima/search?q=title%3Ascreenshot&restrict_sr=1)”

Bearing these two things in mind I started looking at the [Reddit API docs](https://www.reddit.com/dev/api/), which are… confusing, to say the least. What I understood from it, was that I could fetch the submissions that met the above two conditions by implementing the following steps:

- [Creating](https://www.reddit.com/prefs/apps) a Reddit application
- Authenticating via OAuth2 with the credentials provided by the application
- Use the corresponding API calls to fetch the data I need

Ok, cool, let’s get going!

Well… No. I’m mainly a [Drupal](https://www.drupal.org/) developer but I knew from the start that Drupal would not be the best framework to create this bot. It has too much clutter and all I needed was a simple database layer accompanied with some kind of HTTP client. As Drupal uses a lot of [Symfony](https://symfony.com/) components, Symfony would be the obvious winner. It allows you to pull together the packages you need and start developing right away, BUT…

I’m always in for learning something new, so I started looking at the cool kid on the block, [Laravel](https://laravel.com/):

> The PHP Framework for Web Artisans

as they like to call it. I kind of liked the first tests I ran with it. Also, the speed with which you can start new projects made me decide to go with Laravel.

---

## The fun part: programming and putting it all together

### Figuring out the API calls

First I had to figure out the requests’ and responses’ structure of the Reddit API. After messing around for a few hours I came up with five requests I would need to fetch and cross-post the required data.

1. Search subreddits that have a dedicated flair:

```text
https://oauth.reddit.com/r/[SUBREDDIT]/search.json?q=flair:”[FLAIR]”&restrict_sr=1&sort=new
```

2\. Search subreddits that do not have a flair but need searching on the title:

```text
https://oauth.reddit.com/r/[SUBREDDIT]/search.json?q=title:[QUERY]&restrict_sr=1&sort=new
```

3\. Search subreddits where just a list of all newest submissions is required:

```text
https://oauth.reddit.com/r/[SUBREDDIT]/new.json
```

4\. Cross-post a submission to r/GamePhotoModePorn:

```text
https://oauth.reddit.com/api/submit
```

5\. Automatically update [the submission](https://www.reddit.com/r/GamePhotoModePorn/comments/jfwjub/welcome_share_thoughts_requests_here/) which contains some info and numbers about r/GamePhotoModePorn:

```text
https://oauth.reddit.com/api/editusertext
```

### Creating a client with Guzzle

With great API calls, comes a great HTTP client a wise man once said… So that’s what I set out to do. Laravel ships with [Guzzle](https://docs.guzzlephp.org/en/stable/), which is the most common library to build your HTTP request with.

I created a class that handles all the API calls and runs them through one method *request().* Here’s a snippet:

```php
<?php

class Reddit {
  
  protected static $USERNAME;
  protected static $PASSWORD;
  protected static $CLIENT_ID;
  protected static $CLIENT_SECRET;

  const ACCESS_TOKEN_URL = 'https://www.reddit.com/api/v1/access_token';
  const API_BASE_URL = 'https://oauth.reddit.com';

  protected $client;
  protected $token;
  
  public function __construct() {
    self::$USERNAME = env('REDDIT_USERNAME');
    self::$PASSWORD = env('REDDIT_PASSWORD');
    self::$CLIENT_ID = env('REDDIT_CLIENT_ID');
    self::$CLIENT_SECRET = env('REDDIT_CLIENT_SECRET');
  }  
  
  public function search($path, $query_params = []) {
    // ...
    return $this->request('GET', $path, [RequestOptions::QUERY => $query_params])
  }  

  public function crossPost($to_subreddit, $title, $submission_id, $flair_id = NULL){
    // ...
    return $this->request('POST', '/api/submit', $payload);
  }
  
  public function editSubmission($submission_id, array $text) {
    // ...
    return $this->request('POST', '/api/editusertext', $payload);
  }  

  protected function request($method, $path, $options = []) {
    // ...
  }
}
```

When you look closely, you’ll see all the cool stuff happens in the *request()* method. A lot of API calls cannot be executed as an anonymous user, that’s why every single one is provided by a *Bearer token* to authenticate the call:

```php
<?php

protected function request($method, $path, $options = []) {
  if (!isset($this->token)) {
    $client = new Client();
    $response = $client->post(self::ACCESS_TOKEN_URL, [
      RequestOptions::AUTH => [
        self::$CLIENT_ID,
        self::$CLIENT_SECRET,
      ],
      RequestOptions::FORM_PARAMS => [
        'grant_type' => 'password',
        'username' => self::$USERNAME,
        'password' => self::$PASSWORD
      ]
    ]);

    if ($response->getStatusCode() !== 200) {
      throw new \Exception('Authentication failed');
    }

    if (!$json = json_decode($response->getBody()->getContents(), TRUE)) {
      throw new \Exception('Authentication failed');
    }

    if (empty($json['access_token'])) {
      throw new \Exception('Authentication failed');
    }

    $this->token = $json['access_token'];
  }

  //...
}
```

When the token is fetched, it is used in the *Authorization* header to execute the actual call:

```php
<?php 

protected function request($method, $path, $options = []) {

  // ... fetching the token.  

  $options[RequestOptions::HEADERS]['Authorization'] = 'Bearer ' . $this->token;
  $options[RequestOptions::HEADERS]['User-Agent'] = '[PLATFORM].[APPLICATION]:v[VERSION] (by /u/[USERNAME])';
  $response = $this->client->request($method, $path, $options);

  return json_decode($response->getBody()->getContents(), TRUE);
}
```

Furthermore, every method returns a structured object e.g. a *Submission* object when *crossPost()* is called.

At this point, I had a class that would fetch the bot the data it needed to start cross-posting to r/GamePhotoModePorn. To make sure it did not cross-post the same submission multiple times, I had to keep track of all the cross-posts made. As you might guess, I used Laravel [models and eloquent](https://laravel.com/docs/8.x/eloquent#defining-models) to achieve this.

### Keeping track of cross-posts

I created a simple model with [Artisan](https://laravel.com/docs/8.x/artisan) to keep track of all the cross-posts:

```bash
php artisan make:model RedditCrossPost
```

Every time the bot cross-posts a submission to r/GamePhotoModePorn it tracks the post in the database:

![](./image-2.png)

*Database snippet*

This prevents cross-posting the same submission multiple times.

### A structured way to define the subreddits to scan

To “feed” the bot with the subreddits to scan, I’ve set up a simple but effective structure.

I started with defining 3 query type objects (one for every different search I mentioned in “*Figuring out the API calls*”):

- FlairQuery
- SearchQuery
- NewestQuery

Each query instance implements the same *interface*. This interface allows the bot to determine the search query string for a specific query type:

```php
<?php

interface QueryInterface {

  public function getString(): ?string;

  public function getTime(): ?string;

  public function getEndpoint(): string;

  public function getQueryParams(): array;
 
}
```

This is a snippet of the FlairQuery class which searches for submissions with a specific flair attached:

```php
<?php

class FlairQuery implements QueryInterface {

  /**
   * {@inheritdoc}
   */
  public function getString(): string {
    return 'flair:"' . $this->string . '"';
  }

  /**
   * {@inheritdoc}
   */
  public function getTime(): ?string {
    return $this->time;
  }

  /**
   * {@inheritdoc}
   */
  public function getEndpoint(): string {
    return 'search.json';
  }

  /**
   * {@inheritdoc}
   */
  public function getQueryParams(): array {
    return [
      'q' => $this->getString(),
      'restrict_sr' => 1,
      'limit' => 100,
      't' => $this->getTime(),
      'sort' => 'new',
    ];
  }
}
```

Next, I defined a “Subreddit” class which defines a... subreddit obviously. The class contains the name, query type(s) to use, and the flair it has to be tagged with:

```php
<?php

class Subreddit {

  protected $id;
  protected $queries;
  protected $flairId;
  
  public function __construct(string $id, array $queries, string $flair_id) {
    $this->id = $id;
    $this->queries = $queries;
    $this->flairId = $flair_id;
  }

  /**
   * @return string
   */
  public function getId(): string {
    return $this->id;
  }

  /**
   * @return \App\Utils\Reddit\Query\QueryInterface[]
   */
  public function getQueries(): array {
    return $this->queries;
  }

  /**
   * @return string
   */
  public function getFlairId(): string {
    return $this->flairId;
  }

}
```

And last but not least, I’ve set up an array of subreddits for the bot to scan:

```php
<?php

final class Subreddits {

  /**
   * @return \App\Utils\Reddit\Subreddit[]
   */
  public static function all() {
    return [
      new Subreddit('assassinscreed', [new FlairQuery('// Photo Mode')], '6c2c4b86-1386-11eb-a32d-0ecf1d66cec3'),
      new Subreddit('controlgame', [new SearchQuery('title:screenshot')], '7729344a-1386-11eb-a013-0e0104ae1b8f'),
      new Subreddit('ghostoftsushimaphoto', [new FlairQuery('Picture')], '7a40e4b60-115d-11eb-a0f4-0ea3cbf63d1f'),
      new Subreddit('HorizonScreenshots', [new NewestQuery()], '859fa4a0-1386-11eb-bb7d-0e9e3d44b775'),
      new Subreddit('SpidermanPS4', [
        new FlairQuery('Photo Mode'),
        new FlairQuery('Photo Mode/Screenshot')
      ], '7b45a914-1386-11eb-9945-0ee605b6d05f'),
    ];
  }

}
```

At this point, I was set up to tie it all together.

### Start cross-posting

I decided to run the bot every 15 minutes, frequently enough to generate new content, but not too much for Reddit to consider it as spam. Laravel allows you to do this with [scheduled tasks](https://laravel.com/docs/8.x/scheduling).

I started by adding the required *Command* class and implementing the *handle()* method. Because of the way I set up my code I could easily iterate over the subreddits and execute the corresponding API calls for each of them:

```php
<?php

class BotCommand extends Command {

  /**
   * Execute the console command.
   */
  public function handle() {
    $cross_submissions = [];
    $reddit = new Reddit();

    foreach (Subreddits::all() as $subreddit) {
      foreach ($subreddit->getQueries() as $query) {
        // Execute API call.
        if (!$submissions = $reddit->search('r/' . $subreddit->getId() . '/' . $query->getEndpoint(), $query->getQueryParams())) {
          continue;
        }

        $cross_submissions = array_merge($cross_submissions, $submissions);
      }
    }

    if (!$cross_submissions) {
      return;
    }
    
    foreach ($cross_submissions as $submission) {
      try {
        $subreddit = $submission->getSubreddit();
        $title = 'Posted by u/' . $submission->getAuthor() . ' in r/' . $subreddit->getId();

        // ... code to check if not cross posted before.
        
        $reddit->crossPost(
          RedditEnums::getSubredditToCrosspostTo(),
          $title,
          $submission->getId(),
          $subreddit->getFlairId()
        );

        // ... code to save cross post to database.
      } catch (\Exception $e) {

      }
    }
}
```

Next, I added the command to my schedule:

```php
$schedule->command('reddit:run-bot')->cron('*/15 * * * *')
```

And I made sure the schedule is executed every minute by a Linux cronjob:

```bash
* * * * * cd /path-to-your-project && php artisan schedule:run >> /dev/null 2>&1
```

## Wrapping up

HOORAY! My bot is currently up and running and doing a very good job at centralizing a lot of in-game screenshots. The time I have to spend to manually moderate it is close to zero, which means I have accomplished what I had set out to do from the beginning:

> To create a *bot* that would do all the hard work for me

There are multiple reasons why I decided to share the approach I took to solve this “issue”. For one, I was surprised by how little decent documentation I was able to find about Reddit API and PHP implementations. Maybe this post can help some of you with the problems you (will) face. I’m also very critical of my own work, so please, if you have any suggestions or feedback on how I could improve, let me know!

Feel free to join [r/GamePhotoModePorn](https://www.reddit.com/r/GamePhotoModePorn/) :)
