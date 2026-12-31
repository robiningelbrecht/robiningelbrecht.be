---
title: "A flippable card built with a custom web component"
date: 2022-01-16T15:00:51Z
description: "Example fo how to build a custom web component. This example includes a flippable card."
image: "./image-1.gif"
---

![](./image-1.gif)

*Preview*

Recently stumbled upon custom [web components](https://developer.mozilla.org/en-US/docs/Web/Web_Components). Although I’m a long time developer, I did not know of their existence 🙈. They basically allow you to create your own HTML tags.

I was trying to recreate the [PlayStation trophy cards,](https://robiningelbrecht.github.io/projects/playstation-trophy-cards/) where I needed a flippable card. I know [React](https://reactjs.org/) is component-based, but I wanted to create my own component in plain JavaScript and HTML and quickly discovered that a custom web component was the way to go.

I read some [documentation](https://developers.google.com/web/fundamentals/web-components) to get me going, and this was the result, my very own custom HTML tag:

```html
<flippable-card>
  <div slot="front"></div>
  <div slot="back"></div>
</flippable-card>
```

It even supports horizontal and vertical flipping:

```html
<flippable-card flip-direction="vertical">
  <div slot="front"></div>
  <div slot="back"></div>
</flippable-card>

<flippable-card flip-direction="horizontal">
  <div slot="front"></div>
  <div slot="back"></div>
</flippable-card>
```

Or have the card show the back by default:

```html
<flippable-card flipped>
  <div slot="front"></div>
  <div slot="back"></div>
</flippable-card>
```

You can find some examples and the source on [my GitHub](https://github.com/robiningelbrecht/flippable-card-web-component). Feel free to fork and adjust it, but give it a ⭐️ when you do. Thanks!
