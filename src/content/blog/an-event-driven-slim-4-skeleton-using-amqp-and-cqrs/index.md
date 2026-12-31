---
title: "An event-driven Slim 4 skeleton using AMQP and CQRS"
date: 2023-02-28T08:52:14Z
description: "I was in need of a no-nonsense, intuitive and easy-to-use skeleton to set up new projects. I decided to open-source it"
image: "./image-1.png"
---

*But why though?*

I was in need of a no-nonsense, intuitive, and easy-to-use skeleton to set up new (personal) projects. After finishing it, I was pretty happy with the result and I decided to open-source it.

![](./image-1.png)

---

For the last two years I’ve been heavily into [DDD](https://en.wikipedia.org/wiki/Domain-driven_design), [CQRS](https://en.wikipedia.org/wiki/Command%E2%80%93query_separation), and [AMQP](https://en.wikipedia.org/wiki/Advanced_Message_Queuing_Protocol), so naturally, the skeleton is built with these principles in mind.

When reading [the documentation](https://php-slim-skeleton.robiningelbrecht.be/), you’ll notice that I provided two installation profiles:

- **Default:** has no examples. You should use this profile if you know what’s up and want to start with a clean slate.
- **Full:** has a complete working example including commandHandlers, eventListeners, domain classes, repositories, …

Both are very easy to set up and should provide you with the necessary tools to get you going.

## The necessary tools

The [development guide](https://php-slim-skeleton.robiningelbrecht.be/development-guide) will explain to you in great detail what the available features are and how you can use them. Apart from the basic [Slim](https://www.slimframework.com/) functionality, the skeleton includes:

- a DI container
- CLI commands
- A CQRS implementation
- An AMQP implementation
- Eventing
- Database migrations
- A template engine

A lot of these functionalities rely on external packages. Why reinvent the wheel, right?

## External packages

Some external packages that are used are:

- [PHP-DI](https://php-di.org/): *The dependency injection container for humans*
- [Symfony console commands](https://symfony.com/doc/current/console.html): *The Console component eases the creation of beautiful and testable command line interfaces*
- [Doctrine migrations](https://www.doctrine-project.org/projects/doctrine-migrations/en/3.6/): *offers additional functionality on top of the database abstraction layer (DBAL) for versioning your database schema*
- [Twig](https://twig.symfony.com/): *Twig, The flexible, fast, and secure template engine for PHP*

If you want to start using the skeleton yourself, start off by reading [the documentation](https://php-slim-skeleton.robiningelbrecht.be/).

It is far from complete, there might be bugs or features that are not included. For any feature requests, help posts, or bug reports, please open an issue in the [issue queue](https://github.com/robiningelbrecht/php-slim-skeleton/issues/new). I’ll be happy to help you out.

Consider giving the repository a ⭐️ if you decide to use the skeleton:

[GitHub - robiningelbrecht/php-slim-skeleton: An event-driven Slim 4 Framework skeleton using AMQP…](https://github.com/robiningelbrecht/php-slim-skeleton)

![](./image-2.png)

*Cover image*
