# Zetra Workshop

Zetra Workshop is a responsive, browser-based Roblox creation helper. It lets you describe a basic model, UI, or TweenService animation, preview a concept, and export a Luau starter script to review in Roblox Studio.

## Try it

Visit the GitHub Pages site after enabling Pages in **Settings → Pages → Deploy from a branch → `main` / root**. Or run locally:

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## What works in this edition

- Select a 3D model, UI design, or animation workflow.
- Pick an example prompt or enter a short description.
- Preview the concept in the page.
- Generate a template-based Luau script, copy it, or download it as `.lua`.
- Model templates build editable Roblox parts. UI scripts create a basic ScreenGui. Animation scripts use TweenService for a procedural loop.
- No account, API key, or build step is required.

## Use the exported script in Roblox Studio

1. Download the `.lua` file.
2. Open it in a text editor and review the generated code.
3. In Studio, create the appropriate Script or LocalScript. UI and client-side animation scripts need a LocalScript; model creation can run from a server Script or a trusted Studio command workflow.
4. Paste the code into the script, place it appropriately, and test in a separate place before using it in a published game.

## Important limitations

This is a local template-based starter, not a Claude/AI service and not a ForgeGUI integration. The preview is illustrative, and prompts are mapped to a few editable Roblox part templates; it does not generate arbitrary mesh geometry, uploaded images, real animation assets, or publish anything to Roblox. For custom meshes, images, or rig animation, use ForgeGUI or Roblox's supported creation tools and import/review those assets in Studio. An actual ForgeGUI integration requires a supported API/MCP connection and your own account/credentials. Never put private API keys in this public static site.
