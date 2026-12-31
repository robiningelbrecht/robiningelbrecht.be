---
title: "Enforcing minimum code coverage with PHPUnit"
date: 2023-04-25T19:47:27Z
description: "Using the PHPUnit event system to enforce a minimum code coverage."
image: "./image-1.png"
---

The new major release of [PHPUnit](https://docs.phpunit.de/en/10.1/) gives developers the opportunity to extend it by using the [event system](https://docs.phpunit.de/en/10.1/extending-phpunit.html#phpunit-s-event-system). This allows us to create extensions and build upon the core functionality of PHPUnit.

![](./image-1.png)

*PHPUnit logo*

---

The extension I created allows you to enforce minimum code coverage by using the [clover xml](https://openclover.org/doc/manual/4.2.0/hacking--using-openclover-for-php.html) report from PHPUnit:

```bash
vendor/bin/phpunit --coverage-clover=path/to/clover.xml -d --min-coverage=100
```

Based on the given threshold (or rule set) the testsuite will

- exit with code 0 if the coverage passes all threshold rules:

![](./image-2.png)

*Example*

- exit with code 1 if the coverage does not pass all rules:

![](./image-3.png)

*Example*

This can be used in your [continuous deployment](https://en.wikipedia.org/wiki/Continuous_deployment) or even a pre-commit hook. Consider giving the repository a ⭐️ if you decide to use the extension:

[GitHub - robiningelbrecht/phpunit-coverage-tools: A PHPUnit 10 extension to enforce minimum code…](https://github.com/robiningelbrecht/phpunit-coverage-tools)
