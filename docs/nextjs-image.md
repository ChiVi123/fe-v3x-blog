# Next.js Image Rules

## Mandatory image component

- ALWAYS use the project wrapper `Image` from `~/components/shared/image` to render images in the UI.
- Do not use a native HTML `<img>` element for image rendering.
- Do not import `next/image` directly in feature, shared, or layout components. Only the wrapper itself imports it.
- This rule applies to feature components, shared components, and layout components.

Import:

```tsx
import Image from "~/components/shared/image";
```

## What the wrapper does

- It renders `next/image` and accepts all of its props, plus an optional `fallbackSrc` (default `/placeholder-image.jpg`).
- On load error, or when `src` is empty, it switches to the fallback image.
- For Cloudinary URLs (`res.cloudinary.com`) it injects `f_auto,q_auto` (and `w_<width>` when `width` is a number) and bypasses the Next.js optimizer (`unoptimized`), so the browser loads directly from the CDN.
- It is a Client Component (`"use client"`), so it can be used inside Server Components as a leaf.

## Implementation requirements

- Provide meaningful `alt` text for informative images.
- Use `alt=""` for decorative images.
- Specify `width` and `height` for fixed-size images, or use `fill` when appropriate.
- Pass a numeric `width` for Cloudinary images, so the CDN returns an appropriately sized file.
- When using `fill`, ensure the parent container has appropriate positioning and dimensions. Cloudinary images are not resized in this case.
- Use `sizes` for responsive images when appropriate.
- Configure non-Cloudinary remote sources in `images.remotePatterns` in `next.config.ts`.
- Do not introduce another image library for UI rendering without an explicit requirement.

## Version compatibility

- Read the installed Next.js Image documentation under `node_modules/next/dist/docs/`.
- Use APIs supported by the installed version.
- Do not assume that examples from another Next.js version are compatible.