const $ = (selector) => document.querySelector(selector);
const state = { kind: 'model', script: '', filename: 'ZetraModel.lua' };
const kinds = {
  model: { pill: '3D MODEL', placeholder: 'A legendary ice sword with a glowing blue blade and silver guard…', label: 'Create 3D model' },
  ui: { pill: 'UI DESIGN', placeholder: 'A clean quest tracker UI with a gold border, title, and progress bar…', label: 'Create UI design' },
  animation: { pill: 'ANIMATION', placeholder: 'A glowing crystal that gently floats and rotates in a loop…', label: 'Create animation' },
};
const suggestions = {
  model: ['✦ Ice sword', '◈ Potion', '⌂ Cabin'],
  ui: ['▣ Quest panel', '♡ Health bar', '✦ Shop window'],
  animation: ['✧ Floating crystal', '↻ Spinning coin', '☼ Glowing orb'],
};
const prompts = {
  model: ['A legendary ice sword with a glowing blue blade and silver guard', 'A cute red potion bottle with a cork and gold label', 'A cozy wooden cabin with a stone chimney'],
  ui: ['A dark fantasy quest tracker with a gold border and progress bar', 'A bright pink health bar with a heart icon', 'A polished item shop window with three item cards'],
  animation: ['A glowing crystal that gently floats and rotates in a loop', 'A gold coin spinning slowly with a sparkle', 'A magical orb pulsing with soft light'],
};

const escapeLua = (value) => String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/[\r\n]/g, ' ');
const cleanName = (value, fallback) => {
  const words = value.match(/[a-zA-Z0-9]+/g) || [];
  return (words.slice(0, 4).map((word) => word[0].toUpperCase() + word.slice(1)).join('') || fallback).slice(0, 36);
};
const color3 = (r, g, b) => `Color3.fromRGB(${r}, ${g}, ${b})`;

function makeModel(prompt, style) {
  const lower = prompt.toLowerCase();
  const name = cleanName(prompt, 'ZetraModel');
  let body;
  if (/sword|blade|dagger|weapon/.test(lower)) {
    const ice = /ice|blue|frost|crystal/.test(lower);
    const bladeColor = ice ? color3(87, 205, 255) : color3(218, 228, 244);
    body = `local sword = Instance.new("Model")
sword.Name = "${escapeLua(name)}"
sword.Parent = workspace

local function part(name, size, color, material, cframe)
    local p = Instance.new("Part")
    p.Name = name
    p.Size = size
    p.Color = color
    p.Material = material
    p.Anchored = true
    p.CanCollide = false
    p.TopSurface = Enum.SurfaceType.Smooth
    p.BottomSurface = Enum.SurfaceType.Smooth
    p.CFrame = cframe
    p.Parent = sword
    return p
end

local origin = CFrame.new(0, 5, 0)
local handle = part("Handle", Vector3.new(0.35, 1.6, 0.35), ${color3(92, 63, 45)}, Enum.Material.Wood, origin)
local guard = part("Guard", Vector3.new(2.2, 0.25, 0.45), ${color3(232, 183, 74)}, Enum.Material.Metal, origin * CFrame.new(0, 0.9, 0))
local blade = part("Blade", Vector3.new(0.6, 3.2, 0.2), ${bladeColor}, Enum.Material.${ice ? 'Neon' : 'Metal'}, origin * CFrame.new(0, 2.55, 0))
local tip = part("BladeTip", Vector3.new(0.38, 0.65, 0.2), ${bladeColor}, Enum.Material.${ice ? 'Neon' : 'Metal'}, origin * CFrame.new(0, 4.45, 0) * CFrame.Angles(0, 0, math.rad(45)))
local pommel = part("Pommel", Vector3.new(0.55, 0.4, 0.55), ${color3(232, 183, 74)}, Enum.Material.Metal, origin * CFrame.new(0, -0.95, 0))
blade.Shape = Enum.PartType.Block
sword.PrimaryPart = handle
print("Created ${escapeLua(name)} in Workspace")`;
  } else if (/tree|pine|forest/.test(lower)) {
    body = `local model = Instance.new("Model")
model.Name = "${escapeLua(name)}"
model.Parent = workspace
local function makePart(name, size, color, material, position, shape)
    local p = Instance.new("Part")
    p.Name, p.Size, p.Color, p.Material = name, size, color, material
    p.Position, p.Anchored, p.CanCollide = position, true, true
    if shape then p.Shape = shape end
    p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
    p.Parent = model
    return p
end
makePart("Trunk", Vector3.new(1.2, 5, 1.2), ${color3(111, 73, 48)}, Enum.Material.Wood, Vector3.new(0, 2.5, 0), Enum.PartType.Cylinder)
makePart("Canopy_Lower", Vector3.new(5, 4, 5), ${color3(50, 133, 83)}, Enum.Material.Grass, Vector3.new(0, 5, 0), Enum.PartType.Ball)
makePart("Canopy_Upper", Vector3.new(3.6, 3.4, 3.6), ${color3(65, 159, 97)}, Enum.Material.Grass, Vector3.new(0, 7.3, 0), Enum.PartType.Ball)
print("Created ${escapeLua(name)} in Workspace")`;
  } else {
    const isCabin = /cabin|house|home|hut/.test(lower);
    body = `local model = Instance.new("Model")
model.Name = "${escapeLua(name)}"
model.Parent = workspace
local function makePart(name, size, color, material, position)
    local p = Instance.new("Part")
    p.Name, p.Size, p.Color, p.Material = name, size, color, material
    p.Position, p.Anchored = position, true
    p.TopSurface, p.BottomSurface = Enum.SurfaceType.Smooth, Enum.SurfaceType.Smooth
    p.Parent = model
    return p
end
${isCabin ? `makePart("CabinBody", Vector3.new(8, 6, 7), ${color3(143, 95, 57)}, Enum.Material.WoodPlanks, Vector3.new(0, 3, 0))
makePart("Roof", Vector3.new(9, 1, 8), ${color3(83, 49, 44)}, Enum.Material.Wood, Vector3.new(0, 6.5, 0))
makePart("Door", Vector3.new(1.5, 3, 0.25), ${color3(81, 49, 32)}, Enum.Material.Wood, Vector3.new(0, 1.5, -3.63))
makePart("Chimney", Vector3.new(1.3, 3, 1.3), ${color3(114, 105, 101)}, Enum.Material.Brick, Vector3.new(2.7, 7, 1))` : `makePart("Base", Vector3.new(4, 1, 4), ${color3(106, 115, 134)}, Enum.Material.Slate, Vector3.new(0, 0.5, 0))
makePart("Body", Vector3.new(3, 4, 3), ${color3(135, 173, 228)}, Enum.Material.${style === 'lowpoly' ? 'SmoothPlastic' : 'Neon'}, Vector3.new(0, 3, 0))
makePart("Detail", Vector3.new(1, 1, 1), ${color3(242, 197, 108)}, Enum.Material.Metal, Vector3.new(0, 5.5, 0))`}
print("Created ${escapeLua(name)} in Workspace")`;
  }
  return `-- Generated by Zetra Workshop. Review before running in Roblox Studio.\n-- Prompt: ${escapeLua(prompt)}\n-- Style: ${style}\n\n${body}\n`;
}

function makeUI(prompt) {
  const name = cleanName(prompt, 'ZetraInterface');
  const title = /shop|store|item/.test(prompt.toLowerCase()) ? 'ITEM SHOP' : /health|heart/.test(prompt.toLowerCase()) ? 'HEALTH' : 'QUEST LOG';
  const accent = /pink|health|heart/.test(prompt.toLowerCase()) ? color3(255, 104, 151) : color3(235, 190, 96);
  return `-- Generated by Zetra Workshop. Place this LocalScript in StarterPlayerScripts and run in Studio.
-- Prompt: ${escapeLua(prompt)}

local Players = game:GetService("Players")
local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local screen = Instance.new("ScreenGui")
screen.Name = "${escapeLua(name)}"
screen.ResetOnSpawn = false
screen.Parent = playerGui

local panel = Instance.new("Frame")
panel.Name = "Panel"
panel.Size = UDim2.fromOffset(310, 190)
panel.Position = UDim2.new(0, 28, 0.5, -95)
panel.BackgroundColor3 = Color3.fromRGB(25, 27, 38)
panel.BorderSizePixel = 0
panel.Parent = screen
local corner = Instance.new("UICorner")
corner.CornerRadius = UDim.new(0, 14)
corner.Parent = panel
local stroke = Instance.new("UIStroke")
stroke.Color = ${accent}
stroke.Thickness = 1.5
stroke.Parent = panel

local header = Instance.new("TextLabel")
header.Name = "Title"
header.Size = UDim2.new(1, -28, 0, 35)
header.Position = UDim2.fromOffset(14, 14)
header.BackgroundTransparency = 1
header.Font = Enum.Font.GothamBold
header.Text = "${escapeLua(title)}"
header.TextColor3 = ${accent}
header.TextSize = 14
header.TextXAlignment = Enum.TextXAlignment.Left
header.Parent = panel

local description = Instance.new("TextLabel")
description.Name = "Description"
description.Size = UDim2.new(1, -28, 0, 48)
description.Position = UDim2.fromOffset(14, 52)
description.BackgroundTransparency = 1
description.Font = Enum.Font.Gotham
description.Text = "${escapeLua(prompt.slice(0, 70))}"
description.TextColor3 = Color3.fromRGB(219, 221, 231)
description.TextSize = 13
description.TextWrapped = true
description.TextXAlignment = Enum.TextXAlignment.Left
description.Parent = panel

local bar = Instance.new("Frame")
bar.Name = "ProgressTrack"
bar.Size = UDim2.new(1, -28, 0, 10)
bar.Position = UDim2.fromOffset(14, 112)
bar.BackgroundColor3 = Color3.fromRGB(52, 55, 69)
bar.BorderSizePixel = 0
bar.Parent = panel
local barCorner = Instance.new("UICorner")
barCorner.CornerRadius = UDim.new(1, 0)
barCorner.Parent = bar
local fill = Instance.new("Frame")
fill.Name = "ProgressFill"
fill.Size = UDim2.new(0.65, 0, 1, 0)
fill.BackgroundColor3 = ${accent}
fill.BorderSizePixel = 0
fill.Parent = bar
local fillCorner = Instance.new("UICorner")
fillCorner.CornerRadius = UDim.new(1, 0)
fillCorner.Parent = fill

local button = Instance.new("TextButton")
button.Name = "Action"
button.Size = UDim2.new(1, -28, 0, 34)
button.Position = UDim2.fromOffset(14, 137)
button.BackgroundColor3 = ${accent}
button.BorderSizePixel = 0
button.Font = Enum.Font.GothamBold
button.Text = "TRACK QUEST"
button.TextColor3 = Color3.fromRGB(25, 27, 38)
button.TextSize = 12
button.Parent = panel
local buttonCorner = Instance.new("UICorner")
buttonCorner.CornerRadius = UDim.new(0, 8)
buttonCorner.Parent = button
button.Activated:Connect(function()
    print("${escapeLua(title)} button pressed")
end)

print("Created ${escapeLua(name)} in PlayerGui")
`;
}

function makeAnimation(prompt) {
  const name = cleanName(prompt, 'ZetraAnimation');
  const target = /gui|button|panel|ui/.test(prompt.toLowerCase()) ? 'GuiObject' : 'BasePart';
  const sample = target === 'GuiObject' ? 'local target = player:WaitForChild("PlayerGui"):FindFirstChildWhichIsA("ScreenGui", true):FindFirstChildWhichIsA("GuiObject", true)' : 'local target = workspace:FindFirstChild("AnimationTarget") or workspace:FindFirstChildWhichIsA("BasePart")';
  const setup = target === 'GuiObject' ? 'local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\n' : '';
  const initial = target === 'GuiObject' ? 'local originalPosition = target.Position\nlocal floatPosition = originalPosition - UDim2.fromOffset(0, 14)' : 'local originalCFrame = target.CFrame\nlocal floatCFrame = originalCFrame * CFrame.new(0, 1.2, 0)';
  const tweenProps = target === 'GuiObject' ? 'Position = floatPosition' : 'CFrame = floatCFrame';
  const resetProps = target === 'GuiObject' ? 'Position = originalPosition' : 'CFrame = originalCFrame';
  return `-- Generated by Zetra Workshop. Review and adapt the target before running.
-- Prompt: ${escapeLua(prompt)}
-- This is a procedural TweenService animation, not a published Roblox animation asset.

local TweenService = game:GetService("TweenService")
${setup}
${sample}
if not target then
    warn("Zetra animation: add a matching target instance, then run again")
    return
end

local info = TweenInfo.new(1.1, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut)
${initial}
local up = TweenService:Create(target, info, { ${tweenProps} })
local down = TweenService:Create(target, info, { ${resetProps} })

local function playLoop()
    while target.Parent do
        up:Play()
        up.Completed:Wait()
        down:Play()
        down.Completed:Wait()
    end
end

task.spawn(playLoop)
print("Started ${escapeLua(name)}")
`;
}

function notify(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(notify.timeout);
  notify.timeout = setTimeout(() => toast.classList.remove('visible'), 2300);
}

function updateKind(kind) {
  state.kind = kind;
  const info = kinds[kind];
  document.querySelectorAll('.nav-item').forEach((item) => item.classList.toggle('active', item.dataset.kind === kind));
  $('#kind-pill').textContent = info.pill;
  $('#prompt-input').placeholder = info.placeholder;
  $('#generate-label').textContent = info.label;
  $('#canvas').dataset.kind = kind;
  $('#suggestions').innerHTML = suggestions[kind].map((suggestion, index) => `<button class="suggestion" data-prompt-index="${index}">${suggestion}</button>`).join('');
  document.querySelectorAll('.suggestion').forEach((button) => {
    button.addEventListener('click', () => {
      $('#prompt-input').value = prompts[kind][Number(button.dataset.promptIndex)];
      updateCount();
      updateCaption();
    });
  });
  $('#output-panel').hidden = true;
  $('#download-button').disabled = true;
  $('#preview-status').textContent = 'Ready to create';
  updateCaption();
}

function updateCount() { $('#char-count').textContent = `${$('#prompt-input').value.length} / 500`; }
function updateCaption() {
  const text = $('#prompt-input').value.trim();
  const names = { model: '3D Model', ui: 'UI Design', animation: 'Animation' };
  $('#preview-caption').textContent = `${text ? cleanName(text, names[state.kind]) : names[state.kind]} · ${$('#style-select').selectedOptions[0].text}`;
}
function updatePreview() {
  $('#canvas').classList.remove('generated');
  void $('#canvas').offsetWidth;
  $('#canvas').classList.add('generated');
  updateCaption();
}

function generate() {
  const prompt = $('#prompt-input').value.trim();
  if (!prompt) {
    $('#prompt-input').focus();
    notify('Describe your idea first, or choose an example.');
    return;
  }
  if (prompt.length > 500) {
    notify('Keep your description under 500 characters.');
    return;
  }
  const style = $('#style-select').value;
  const button = $('#generate-button');
  button.disabled = true;
  $('#generate-label').textContent = 'Building your idea…';
  $('#preview-status').textContent = 'Generating Luau…';
  setTimeout(() => {
    state.script = state.kind === 'model' ? makeModel(prompt, style) : state.kind === 'ui' ? makeUI(prompt) : makeAnimation(prompt);
    state.filename = `${cleanName(prompt, 'ZetraAsset')}.lua`;
    $('#code-output').textContent = state.script;
    $('#output-title').textContent = `${kinds[state.kind].pill.replace('3D ', '')} · ${cleanName(prompt, 'New creation')}`;
    $('#output-panel').hidden = false;
    $('#download-button').disabled = false;
    $('#preview-status').textContent = 'Luau script ready';
    $('#model-preview').setAttribute('aria-label', `${kinds[state.kind].pill}: ${prompt}`);
    updatePreview();
    button.disabled = false;
    $('#generate-label').textContent = kinds[state.kind].label;
    $('#output-panel').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, 450);
}

function downloadScript() {
  if (!state.script) return;
  const blob = new Blob([state.script], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = state.filename;
  link.click();
  URL.revokeObjectURL(url);
  notify('Luau script downloaded. Open it in Roblox Studio to review.');
}

document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click', () => updateKind(item.dataset.kind)));
$('#prompt-input').addEventListener('input', () => {
  if ($('#prompt-input').value.length > 500) $('#prompt-input').value = $('#prompt-input').value.slice(0, 500);
  updateCount();
  updateCaption();
});
$('#style-select').addEventListener('change', updateCaption);
$('#generate-button').addEventListener('click', generate);
$('#download-button').addEventListener('click', downloadScript);
$('#save-button').addEventListener('click', downloadScript);
$('#copy-button').addEventListener('click', async () => {
  if (!state.script) return;
  try { await navigator.clipboard.writeText(state.script); notify('Luau copied to clipboard.'); }
  catch { notify('Clipboard unavailable. Select and copy the code below.'); }
});
$('#reset-preview').addEventListener('click', () => {
  $('#prompt-input').value = '';
  updateCount();
  updateCaption();
  $('#output-panel').hidden = true;
  $('#download-button').disabled = true;
  $('#preview-status').textContent = 'Ready to create';
  notify('Preview reset.');
});
$('#help-button').addEventListener('click', () => $('#studio-help').scrollIntoView({ behavior: 'smooth' }));
document.querySelectorAll('.suggestion').forEach((button) => button.addEventListener('click', () => {
  const index = Number(button.dataset.promptIndex);
  $('#prompt-input').value = prompts[state.kind][index];
  updateCount();
  updateCaption();
}));
$('#prompt-input').addEventListener('keydown', (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') generate();
});
