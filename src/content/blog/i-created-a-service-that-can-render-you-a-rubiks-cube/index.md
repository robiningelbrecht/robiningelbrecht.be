---
title: "I created a service that can render you a Rubik’s cube"
date: 2022-11-01T17:43:07Z
description: "Generate Full 3D pictures of a Rubiks cube"
image: "./image-1.jpg"
---

A few weeks ago I bought myself a Rubik’s cube and I’ve been fascinated by it since then. Because of this, (and maybe because I’m a developer as well) I wanted to create a tool to render the magical Rubik’s cube as an SVG image 🤓.

![](./image-1.jpg)

*Photo by [Kenny Eliason](https://unsplash.com/@neonbrand?utm_source=medium&utm_medium=referral) on [Unsplash](https://unsplash.com?utm_source=medium&utm_medium=referral)*

---

The idea is to navigate to [https://puzzle-generator.robiningelbrecht.be/cube](https://puzzle-generator.robiningelbrecht.be/cube) and provide query parameters to [configure](https://puzzle-generator.robiningelbrecht.be/) the desired cube:

![](./image-2.png)

*Default render*

There are a quite a few configuration options available for you to thinker with:

```php
<?php 

# Scrambled
'https://puzzle-generator.robiningelbrecht.be/cube?cube[algorithm]=M2 E2 S2'

# Cube size
'https://puzzle-generator.robiningelbrecht.be/cube?cube[size]=6'

# Rotations
'https://puzzle-generator.robiningelbrecht.be/cube?rotations[0][axis]=y&rotations[0][value]=120&rotations[1][axis]=x&rotations[1][value]=120'

# Color scheme
'https://puzzle-generator.robiningelbrecht.be/cube?cube[colorScheme][U]=EFFF01&cube[colorScheme][R]=047F01'

# Mask
'https://puzzle-generator.robiningelbrecht.be/cube?cube[mask]=lastLayerEdges'

# Case
'https://puzzle-generator.robiningelbrecht.be/cube?cube[case]=F U F U2 F U R U R U F'

# View from top
'https://puzzle-generator.robiningelbrecht.be/cube?view=top'

# View as net
'https://puzzle-generator.robiningelbrecht.be/cube?view=net'

# Combination
'https://puzzle-generator.robiningelbrecht.be/cube?size=250&backgroundColor=cccccc&cube[size]=4&cube[algorithm]=R U D2'
```

*Examples*

The full documentation is available on [https://puzzle-generator.robiningelbrecht.be/](https://puzzle-generator.robiningelbrecht.be/). Feel free to open issues and suggest cool new features, I might consider to add them 😎
