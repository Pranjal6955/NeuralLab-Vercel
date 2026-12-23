# NeuralLab

Open index.html in a browser to try the site locally. The website uses HTML, CSS, JavaScript and SVG. All fonts are included. No dependency installation, database or API keys are needed.

## Deploy on Vercel

1. Extract the ZIP. Keep index.html, the scripts, style.css, network.svg and the fonts folder together at the project root.
2. Upload the extracted files to a Git repository and import the repository in Vercel.
3. Select Other as the framework preset. Leave the build command empty. The output directory is the project root (a single dot).
4. Click Deploy.

You can also open a terminal in this folder and run npx vercel --prod with Node.js and npm installed. Follow the Vercel prompts.

[Static site build settings](https://vercel.com/docs/builds/configure-a-build) · [Vercel CLI](https://vercel.com/docs/cli/deploy)

## Editing the project

- index.html defines the page structure.
- style.css controls the colours and responsive layout.
- lessons.js contains the explanations, questions and glossary.
- diagrams.js draws the feedforward diagrams.
- components.js draws the recurrent and training diagrams and handles touch interactions.
- app.js connects the lessons, examples, activation curves, quiz and settings.
- fonts/ contains the local fonts and licences.

## Try the interactive examples

Select an MLP connection and change the weight. Drag a purple LSTM or GRU gate, or tap a gate and use the slider. Select Reset values to undo manual adjustments. Use Play or Step to follow a signal. The examples use illustrative weights and simplified states. Progress and theme preferences stay in the current browser.
