---
title: "Better PHPUnit CLI output with Collision"
date: 2023-04-25T20:06:09Z
description: "A bridge between Collision and PHPUnit"
image: "./image-1.png"
---

### A bridge between Collision and PHPUnit

I really like how [Pest PHP](https://pestphp.com/) formats and outputs test results, but I still prefer to use [PHPUnit](https://phpunit.de/). Luckily there’s [Collision](https://github.com/nunomaduro/collision). This package is designed to give you beautiful error reporting when interacting with your app through the command line.

![](./image-1.png)

*Collision logo*

---

The new major release of [PHPUnit](https://docs.phpunit.de/en/10.1/) gives developers the opportunity to extend it by using the [event system](https://docs.phpunit.de/en/10.1/extending-phpunit.html#phpunit-s-event-system).

PHPUnit’s default CLI output is simple and straight forward, but me being me, that’s not enough of course 🙈. That’s why I decided to create a bridge between PHPUnit and Collision.

The extension allows you to

- Output a profiling report at the end of the test run
- Use a compact mode to only output the testsuite results instead of all separate tests
- Feel good about yourself after running your testsuite by displaying a Chuck Noris quote

![](./image-2.png)

*Example CLI output*

Consider giving the repository a ⭐️ if you decide to use the extension:

[GitHub - robiningelbrecht/phpunit-pretty-print: Better PHPUnit CLI output with Collision](https://github.com/robiningelbrecht/phpunit-pretty-print)
