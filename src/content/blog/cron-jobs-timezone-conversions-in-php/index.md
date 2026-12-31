---
title: "Cron jobs & timezone conversions in PHP"
date: 2021-03-19T13:07:14Z
description: "Handling timezone conversions in PHP when scheduling recurring tasks with crontab."
image: "./image-1.png"
---

Like most developers, I often use Linux crontab to schedule recurring tasks, it’s easy and straightforward. Currently, I’m working on an application where users have the possibility to schedule recurring tasks themselves via a slick UI.

![Scheduling](./image-1.png)

There are [several](https://github.com/peppeocchi/php-cron-scheduler) PHP [libraries](https://github.com/jobbyphp/jobby) that allow you to run agnostic cron jobs.

This allows you for example to store several cron job records in your database and pass them to one of these libraries. The library will then do all the heavy lifting for you and decide what cron jobs to run:

![](./image-2.png)

I started testing my “schedule” functionality and everything ran as expected. Job well done… or not?

---

I decided to let some friends of mine beta test the application. To my surprise I received some unexpected feedback:

> The scheduled tasks are not running when I configured them to run. They ran x hours too soon/too late

## The problem

After some debugging, I figured out what was going on. The server the application is running on has the timezone configured as [UTC](https://en.wikipedia.org/wiki/Coordinated_Universal_Time) and the user reporting the bug was located in New York, America.

Let’s consider the following example:

User “*New York*” adds a scheduled task that has to run every day at 1 pm. The corresponding cron job translates to

```text
0 13 * * *
```

Because the server is configured to be UTC, this task will run at 1 pm UTC-time which is actually 8 am in New York ([EDT](https://en.wikipedia.org/wiki/Eastern_Time_Zone)). Ok, cool, let’s fix this.

---

## The solution

The solution is fairly simple, “just” convert the hour part of the cron job from the timezone of the user configuring it to UTC. My first attempt was a little bit too straight forward:

```php
<?php

class CronJob {

  const DATE_FORMAT_CRONTAB = 'G:i';
  const HOUR_FORMAT_CRONTAB = 'G';
  
  public function convert(string $cron_rule, DateTimeZone $server_timezone, DateTimeZone $user_timezone) {
    // Validation
    //...

    // Extract hour part from cron job.
    list($minute, $hour, $day, $month, $week) = explode(' ', $cron_rule);
    if ($hour === '*' || strpos($hour, '*/') === 0) {
      // We do not need to convert the hour as it will run every hour,
      // Or every x hours. It doesn't run on a specific hour.
      return $cron_rule;
    }

    $server_date = new \DateTime('now', $server_timezone);
    $user_date = new \DateTime('now', $user_timezone);

    $server_offset = $server_date->getOffset() / 3600;
    $user_offset = $user_date->getOffset() / 3600;

    $diff = $server_offset - $user_offset;

    // Create a random date object so we can easily add / subtract hours.
    $random_date = DateTimeImmutable::createFromFormat(self::DATE_FORMAT_CRONTAB, date($hour . ':00'));
    $modified_date = $random_date->modify($diff . ' hours');

    // Set the converted cron job with the newly calculated hour.
    return $minute . ' ' . $modified_date->format(self::HOUR_FORMAT_CRONTAB) . ' ' . $day . ' ' . $month . ' ' . $week;
  }
}
```

This code snippet only takes care of “basic” cron jobs like

```text
- 0 13 * * *
- * * * * *
- * */2 * * *
```

More advanced cron jobs were still failing to run at the appropriate time, so after some more coding, I came up with a simple yet effective routine:

```php
<?php

class CronJob {

  const DATE_FORMAT_CRONTAB = 'G:i';
  const HOUR_FORMAT_CRONTAB = 'G';

  public function convert(string $cron_rule, DateTimeZone $server_timezone, DateTimeZone $user_timezone) {
    // Validation
    //...

    // Extract hour part from cron job.
    list($minute, $hour, $day, $month, $week) = explode(' ', $cron_rule);
    if ($hour === '*' || strpos($hour, '*/') === 0) {
      // We do not need to convert the hour as it will run every hour,
      // Or every x hours. It doesn't run on a specific hour.
      return $cron_rule;
    }

    $server_date = new \DateTime('now', $server_timezone);
    $user_date = new \DateTime('now', $user_timezone);

    $server_offset = $server_date->getOffset() / 3600;
    $user_offset = $user_date->getOffset() / 3600;

    $diff = $server_offset - $user_offset;

    // Hour maybe defined as a list of values.
    // For example 5 1,5,23 * * *.
    // Or as a range
    // For example 5 1-5 * * *.
    // Or combo of both.
    // For example 5 1-5,23 * * *.
    $hour = preg_replace_callback('/(?<hour>\d+)/', function (array $matches) use ($diff) {
      $h = $matches['hour'];
      // Create a random date object so we can easily add / subtract hours.
      $random_date = DateTimeImmutable::createFromFormat(self::DATE_FORMAT_CRONTAB, date($h . ':00'));
      $modified_date = $random_date->modify($diff . ' hours');

      return $modified_date->format(self::HOUR_FORMAT_CRONTAB);
    }, $hour);

    return $minute . ' ' . $hour . ' ' . $day . ' ' . $month . ' ' . $week;
  }
}
```

This snippet uses the magic of [regexes](https://www.php.net/manual/en/reference.pcre.pattern.syntax.php) to filter out all hours and replaces them with the appropriate ones.

After deploying this, the feedback came back positive:

> The scheduled tasks are now running when I configured them to run.

---

Maybe I’ll create a composer package so other people can use it as a library, don’t know yet 😉
