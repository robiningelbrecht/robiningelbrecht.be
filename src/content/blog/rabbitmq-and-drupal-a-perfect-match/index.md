---
title: "RabbitMQ and Drupal, a perfect match"
date: 2022-05-10T18:46:44Z
description: "This post aims to illustrate how to set up AMQP within Drupal. It contains a base structure with some working examples."
image: "./image-1.png"
---

A while back, I needed an AMQP ([RabbitMQ](https://www.rabbitmq.com/)) implementation for [Drupal](https://www.drupal.org/). As usual, I browsed for existing contrib modules and, sure enough, a few popped up:

- [https://www.drupal.org/project/rabbitmq](https://www.drupal.org/project/rabbitmq)
- [https://www.drupal.org/project/amqp_integration](https://www.drupal.org/project/amqp_integration)

But after careful inspection, none of the above did what I wanted them to do 🤓. That’s why I decided to create my own implementation.

---

The modules I provided basically contain 3 main things:

- **Worker**: A specific class that processes a message, also handles failures in case it could not process the message
- **Queue**: A class that represents a RabbitMQ queue and allows for messages to be pushed to the corresponding queue. Each queue is linked to a worker
- **Consumer**: Process that consumes a specific queue and its messages. Each queue can have zero or more consumers

The above classes make for a basic framework that allows you to

- Define queues and workers
- Push messages to queues
- Consume queues with a *drush* command or a background process

This is all explained in great detail on the [README page](https://github.com/robiningelbrecht/drupal-amqp-rabbitmq/) of the repository that contains all the (example) code. Fork, edit and use the code as you see fit, but as always, git the repo a ⭐️ when you do.

Happy queueing and consuming!

![](./image-1.png)

*RabbitMQ logo*
