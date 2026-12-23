# How this site is built

No framework, one stylesheet, one script, and a lot of white.

The home page is plain HTML, and everything that moves behind it is drawn by one script on one canvas.

## Cuts, not fades

The words and pictures arrive as hard cuts, the way a lyric video does it. In CSS that is one timing function:

```css
@keyframes cut {
  from { visibility: hidden; }
  to   { visibility: visible; }
}
.big { animation: cut 1.5s steps(1, end) both; }
```

`steps(1, end)` holds the first frame until the time is up, then jumps. There is no easing to tune.

## The circle

The transmutation circle is code, not an image. Every length is a fraction of the outer radius, so it stays sharp at any size. Each line knows when it starts and how long it takes, and the circle builds itself from that list.

The words on the rim are set one letter at a time. The width of each letter decides how much of the arc it gets.

## The hand

The iron hand is real. It belonged to Götz von Berlichingen, a German knight who lost his own hand in 1504. The picture is an old engraving by Carl Lang.

## The ground

The landscape is a grid of small rectangles moved by three sine waves. A point is only drawn when its random number falls under a limit, and the limit rises with the height of the wave. That is why the crests look dense and the valleys look empty.

## Turning it off

The button in the header stops all of it. If your device asks for reduced motion, nothing moves in the first place.
