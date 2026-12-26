# Mainframe Interactive Video Website Process

This document explains the complete workflow for creating the interactive Mainframe landing page: prepare the character image, generate the head-rotation video, build the website, and connect the video to mouse-controlled scrubbing.

## 1. Tools

Use an AI coding agent such as Codex to create and modify the website.

The website stack is:

- React
- ReactDOM
- TypeScript
- Vite
- Tailwind CSS

Do not add another UI library. `lucide-react` may be available, but it is not needed for this page.

## 2. Overall workflow

Follow these steps in order:

1. Prepare the character reference image.
2. Resize the image to a 16:9 composition.
3. Generate a 5-second head-rotation video from the reference images.
4. Create the React/Vite landing page.
5. Replace the placeholder background video with the generated video.
6. Test mouse scrubbing across the entire video timeline.
7. Check the layout, typography, mobile menu, buttons, and video behavior on desktop and mobile.

## 3. Prepare and resize the image

Use the image tool with the character image as the reference. The character should remain visually consistent, centered, and suitable for a wide video composition.

### Copy-ready image resize prompt

```text
Resize the image to a 16:9 aspect ratio. Keep the character exactly the same and place the character in the center of the frame. Preserve the facial identity, hairstyle, clothing, body position, background, lighting, colors, and proportions. Do not crop or distort the character. Extend or adjust the background naturally if necessary so the final composition is clean and suitable for video generation.
```

### Image checklist

- The final image is 16:9.
- The character is centered horizontally.
- The full head and shoulders are visible.
- The background is clean and consistent.
- The lighting is even.
- The character is not stretched, distorted, or cropped.

## 4. Generate the character head-rotation video

Provide the three character reference images to the video-generation tool. The video should begin with the character looking left, rotate smoothly through the center, and finish looking right.

The center-facing pose must happen at the exact midpoint of the video. For a 5-second video, the character should face the camera at approximately 2.5 seconds.

### Copy-ready video prompt

```text
Create a smooth, continuous character head-rotation animation using the three provided reference images.

Start with the character looking left. Gradually rotate the head toward the center, then smoothly rotate toward the right. The center-facing position must occur exactly at the midpoint of the video.

Maintain the exact same facial identity, hairstyle, clothing, body position, background, lighting, and character proportions throughout the entire animation. Only the head and eyes should move horizontally. Keep the shoulders, body, and camera completely stationary.

Use natural, consistent, frame-by-frame motion with a uniform rotation speed. Do not introduce sudden movements or changes between frames.

Do not add blinking, facial expressions, talking, breathing animation, camera movement, zooming, parallax, background movement, or unnecessary body movement.

The animation must be suitable for bidirectional video scrubbing controlled by horizontal mouse movement on an interactive website. The video should look coherent when played forward or backward.

Render in high quality with smooth frame interpolation. Use a 16:9 aspect ratio and a duration of exactly 5 seconds.
```

### Video checklist

- Duration is exactly 5 seconds.
- Aspect ratio is 16:9.
- The left-facing pose is at the beginning.
- The center-facing pose is at the midpoint.
- The right-facing pose is at the end.
- The head and eyes move, but the shoulders and body remain still.
- The camera and background remain still.
- There is no blinking, talking, breathing, zooming, or extra animation.
- Forward and backward playback both look natural.

## 5. Create the website

Open the project in the AI coding agent and use the prompt below. This prompt contains the complete design and behavior specification for the Mainframe landing page.

### Copy-ready website prompt

```text
Build a full-screen hero landing page for a creative agency called "Mainframe" using React, TypeScript, Vite, and Tailwind CSS.

## FONTS

Load these two fonts in index.html using stylesheet links:

- Heading: https://db.onlinewebfonts.com/c/5ac3fe7c6abd2f62067f266d89671492?family=HelveticaNowDisplay-Medium
- Body: https://db.onlinewebfonts.com/c/1aa3377e489837a26d019bba501e779d?family=HelveticaNowDisplayW01-Rg

In index.css, define:

:root {
  --font-heading: 'HelveticaNowDisplay-Medium', 'Helvetica Neue', Arial, sans-serif;
  --font-body: 'HelveticaNowDisplayW01-Rg', 'Helvetica Neue', Arial, sans-serif;
}

body {
  font-family: var(--font-body);
}

Use var(--font-body) throughout the page except for the logo text, which must use var(--font-heading).

## BACKGROUND VIDEO: MOUSE-SCRUB CONTROL

Create a full-screen video element with these styles:

- position: fixed
- inset: 0
- z-index: 0
- object-fit: cover
- object-position: 70% center

Use this initial video source:

https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4

The video must be muted, playsInline, and preload="auto". It must not autoplay.

Scrub the video forward and backward based on horizontal mouse movement. Add a mousemove listener to window. Track prevX, calculate:

delta = currentX - prevX

Convert the horizontal movement into a time offset using:

(delta / window.innerWidth) * SENSITIVITY * video.duration

Set SENSITIVITY to 0.8. Clamp the target time between 0 and video.duration. Use video.currentTime to seek.

Prevent seek flooding: add an onSeeked handler that queues the next seek when targetTime has changed while a seek is already in progress. Clean up the mousemove and seek listeners when the component unmounts.

The video must scrub smoothly in both directions and must not play automatically.

## NAVBAR

Create a fixed navbar with z-index: 10, full width, and these Tailwind classes or equivalent styles:

- padding: px-5 sm:px-8 py-4 sm:py-5
- display: flex
- justify-content: space-between
- align-items: center

### Logo

On the left, create a flex row with gap-3:

- Text: Mainframe®
- Font size: text-[21px] sm:text-[26px]
- tracking-tight
- black
- use var(--font-heading)

Place the decorative asterisk character ✳︎ beside the logo:

- text-[25px] sm:text-[30px]
- black
- select-none
- letter-spacing: -0.02em

### Desktop navigation

Show the navigation from the md breakpoint upward. Use a flex row with text-[23px] and black text. The links are:

Labs, Studio, Openings, Shop

Separate the links with commas rendered as ", ". Each link must use hover:opacity-60 and transition-opacity.

On the right, show an underlined "Get in touch" anchor at text-[23px] with hover:opacity-60 and transition-opacity.

### Mobile menu

Below the md breakpoint, show a hamburger button with three horizontal bars. Each bar is w-6 h-[2px] bg-black, with gap-[5px].

When opened:

- The top bar rotates 45 degrees and translates down 7px.
- The middle bar fades to opacity 0.
- The bottom bar rotates -45 degrees and translates up 7px.
- All transitions use duration-300.

Create a mobile overlay with z-index: 9:

- fixed inset-0
- bg-white/95
- backdrop-blur-sm
- flex column
- vertically centered
- left-aligned
- px-8 gap-8

Use the same navigation links at text-[32px] font-medium, plus an underlined "Get in touch" link. Fade the overlay using opacity and pointerEvents. Hide it at md and above.

## HERO SECTION

Create a full-screen hero section with z-index: 1, flex column, and overflow-hidden.

Responsive layout:

- Mobile: justify-end pb-12
- md and above: justify-center pb-0
- Horizontal padding: px-5 sm:px-8 md:px-10

Place the content in a relative z-10 container with max-w-xl.

### Blurred intro label

Create a pointer-events-none, select-none label with mb-5 sm:mb-6.

Use:

- font-size: clamp(18px, 4vw, 26px)
- line-height: 1.3
- font-weight: 400
- color: #000
- filter: blur(4px)

The label contains exactly two lines:

Hey there, meet A.R.I.A,
Mainframe's Adaptive Response Interface Agent

### Typewriter text

Display this text:

Glad you stopped in. Good taste tends to find us. Now, what are we building?

Create a custom useTypewriter hook with:

- text as an input
- speed defaulting to 38ms per character
- startDelay defaulting to 600ms
- an interval that reveals one character at a time after the delay
- a return value of { displayed, done }

Render the text in a p element with:

- black text
- mb-5 sm:mb-6
- font-size: clamp(18px, 4vw, 26px)
- line-height: 1.35
- font-weight: 400
- min-height: 54px

While typing, show a blinking cursor:

- inline-block
- w-[2px]
- h-[1.1em]
- bg-black
- align-middle
- ml-[2px]
- CSS animation: blink 1s step-end infinite

The blink keyframes must have opacity 1 at 0% and 100%, and opacity 0 at 50%. Hide the cursor when done is true.

### Action pills

Show the action pills 400ms after page load, independently of the typewriter. Do not wait for the typewriter to finish.

Animate them from opacity 0 and translateY(8px) to opacity 1 and translateY(0). Use:

transition: opacity 0.4s ease, transform 0.4s ease

The container uses flex flex-wrap gap-y-1.

Create these four white pill buttons:

- Pitch us an idea
- Come work here
- Send a brief hello
- See how we operate

Button styling:

- inline-flex
- items-center
- justify-center
- bg-white
- text-black
- border border-black/10
- rounded-full
- text-[13px] sm:text-[15px]
- px-4 sm:px-5
- py-[0.3em]
- mx-[0.2em]
- mb-[0.4em]
- whitespace-nowrap

On hover, use bg-black text-white with transition-colors duration-200.

Create one outline pill button with this text:

Reach us: hello@mainframe.co

Underline the email using underline-offset-1. Add a small 12x12 inline SVG copy icon consisting of two overlapping rectangles. Use gap-2 sm:gap-3 between the text and icon.

The outline button uses:

- text-white
- bg-transparent
- border border-white
- rounded-full
- the same sizing as the other pills

On hover, use bg-white text-black. On click, copy hello@mainframe.co to the clipboard using navigator.clipboard.writeText(). Handle clipboard failure gracefully.

## DEPENDENCIES

Use only React, ReactDOM, Tailwind CSS, and Vite. Do not add another UI library. Lucide-react is available but is not used in this component.
```

## 6. Replace the website video

After generating the website, replace the initial CloudFront video URL with the final video file or hosted URL.

Make sure the replacement video:

- Uses the same 16:9 format expected by the page.
- Has a duration of exactly 5 seconds, if possible.
- Is loaded by the video element before testing scrubbing.
- Is not configured to autoplay.
- Is muted and uses `playsInline`.

### Copy-ready video replacement prompt

```text
Replace the current background video with my provided character head-rotation video. Keep the existing full-screen layout, object-fit: cover, object-position: 70% center, muted playback, playsInline behavior, and preload="auto".

Do not autoplay the video. Keep the horizontal mouse-scrubbing behavior. Make sure cursor movement maps correctly to the video timeline: moving the cursor to the right advances the video, moving it to the left reverses the video, and the center-facing character pose appears at the middle of the scrub range.

Inspect and correct the seek logic if necessary so rapid mouse movement does not flood the browser with seek requests. Preserve the existing onSeeked queue behavior, clamp currentTime between 0 and video.duration, and clean up all event listeners when the component unmounts.
```

## 7. Test mouse scrubbing

Check the interaction using the following sequence:

1. Load the page and confirm that the video does not autoplay.
2. Move the mouse slowly from left to right. The character should rotate from left-facing to right-facing.
3. Move the mouse from right to left. The video should scrub backward smoothly.
4. Stop the mouse at the midpoint of the screen. The character should be approximately center-facing.
5. Move the mouse quickly and confirm that the video does not stutter or become stuck.
6. Move the cursor repeatedly in both directions and confirm that the video never seeks outside its duration.
7. Resize the browser and confirm that the interaction still uses the current window width.
8. Test the mobile layout separately. If touch scrubbing is required, add a touch or pointer implementation without breaking mouse support.

## 8. Final quality checklist

### Video

- The correct video is displayed.
- The video fills the viewport.
- The character stays visually consistent.
- Scrubbing works in both directions.
- The center pose is aligned to the middle of the scrub range.
- No unwanted autoplay, blinking, talking, zooming, or body movement appears.

### Layout

- The navbar stays fixed above the video.
- Desktop links are hidden on small screens.
- The hamburger menu opens and closes correctly.
- The hero content is readable over the video.
- The blurred intro label and typewriter text match the specification.
- The action pills appear after 400ms.
- The copy button copies the correct email address.

### Responsive behavior

- The page works at mobile, tablet, and desktop widths.
- Text does not overflow horizontally.
- The video remains properly cropped.
- The mobile overlay covers the full viewport.
- All controls remain accessible and visible.

## 9. Common fixes

### The video does not scrub

Confirm that the video metadata has loaded and that `video.duration` is not `NaN`. Start seeking only after the `loadedmetadata` event.

### Scrubbing feels too sensitive

Lower `SENSITIVITY` from `0.8` to a smaller value such as `0.4`.

### Scrubbing feels too slow

Increase `SENSITIVITY`, but keep the value low enough to avoid jumping through the timeline.

### The video seeks constantly or stutters

Keep only one active seek at a time and queue the newest target time in the `onSeeked` handler. Do not create a new video element for each mouse event.

### The center pose is not in the middle

Check the generated video first. The center-facing pose must be located at half the video duration. If the video itself is not symmetrical, adjust the source video or map the scrub range to the intended center frame.

### The character is cropped incorrectly

Adjust `object-position` or revise the image/video composition. Keep the character centered in the source asset before changing the CSS crop.
