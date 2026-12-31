---
title: "Embracing immutability in PHP 8.5 with the new clone() method"
date: 2026-02-04T06:56:16Z
description: "Using the new clone() method in PHP 8.5 to refactor mutable value objects into immutable ones."
image: "./image-1.png"
---

In most of my projects, I rely heavily on ([value) objects](https://en.wikipedia.org/wiki/Value_object). So far, I’ve used a mix of *mutable* and *immutable* implementations. Don’t ask me why, I suspect it had more to do with my mood that day than any grand design decision.

> An **immutable object** is an object whose **state cannot be changed after it has been created**. Once you create it, its data or properties are fixed, and any operation that would normally modify it instead returns a **new object** with the updated state.

With PHP 8.5 introducing the new [clone](https://www.php.net/releases/8.5/en.php#clone-with) method, I decided it was the perfect time to revisit much of my [**Statistics for Strava**](https://github.com/robiningelbrecht/statistics-for-strava) code and refactor the objects I had kept mutable until now.

![](./image-1.png)

## The old, mutable way

Consider this simple example: a Route class that lets me update the optional property relativeActivityUri after the object has been created.

```php
final class Route
{
    private string $relativeActivityUri;

    private function __construct(
        private readonly ActivityId $activityId,
        private readonly string $name,
        private readonly Kilometer $distance,
    ) {
    }

    public static function create(
        ActivityId $activityId,
        string $name,
        Kilometer $distance,
    ): self {
        return new self(
            activityId: $activityId,
            name: $name,
            distance: $distance,
        );
    }

    public function getActivityId(): ActivityId
    {
        return $this->activityId;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getDistance(): Kilometer
    {
        return $this->distance;
    }

    public function enrichWithRelativeActivityUri(string $uri): void
    {
        $this->relativeActivityUri = $uri;
    }
}
```

Here’s an example in action. Notice how the Route object modifies it’s own state:

```php
$activityId = ActivityId::random();
$route = Route::create(
    activityId: $activityId,
    name: 'The longest route ever created',
    distance: Kilometer::fromFloat(100.00),
);

// Enrich the route with the relative URI.
$route->enrichWithRelativeActivityUri($this->urlBuilder->buildFor($activityId));

// Do other complicated things with the UPDATED $route object.
```

This works fine… until it doesn’t:

- Changing an object in one place can break code elsewhere that references it.
- Tracking state changes over time can be tricky.
- Harder to reason about functions that modify objects.
- Caching, equality checks, and value-based comparisons become error-prone.

This approach has caused me trouble before, so I decided to put on my refactoring cap 🎩.

## The new, immutable way

My goal was to move toward this implementation:

```php
$activityId = ActivityId::random();
$route = Route::create(
    activityId: $activityId,
    name: 'The longest route ever created',
    distance: Kilometer::fromFloat(100.00),
);

$route = $route->withRelativeActivityUri(
  $this->urlBuilder->buildFor($activityId)
);

// Do other complicated things with the NEW $route object.
```

Notice how the Route now returns a new instance of itself instead of changing its own state.

The refactor turned out to be surprisingly simple and came with a bonus I hadn’t expected: I could make the entire class readonly, instead of marking individual properties as readonly:

```php
final readonly class Route
{
    private function __construct(
        private ActivityId $activityId,
        private string $name,
        private Kilometer $distance,
        private ?string $relativeActivityUri,
    ) {
    }

    public static function create(
        ActivityId $activityId,
        string $name,
        Kilometer $distance,
    ): self {
        return new self(
            activityId: $activityId,
            name: $name,
            distance: $distance,
            relativeActivityUri: null,
        );
    }

    public function getActivityId(): ActivityId
    {
        return $this->activityId;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function getDistance(): Kilometer
    {
        return $this->distance;
    }

    public function withRelativeActivityUri(string $uri): self
    {
        return clone ($this, [
            'relativeActivityUri' => $uri,
        ]);
    }
}
```

Refactoring to an immutable object makes my code more predictable, easier to reason about, and free from unexpected side effects. Any change creates a new object, leaving the original intact. Thanks to PHP 8.5’s new clone() method, implementing this has become remarkably simple.

If you want to see the full diff, it’s available in the [GitHub repo of **Statistics for Strava.**](https://github.com/robiningelbrecht/statistics-for-strava/pull/1697/changes#diff-89f452891d9a3af913c202c231f41253d1976e90ba559638dfd1b7694066d669L13)
