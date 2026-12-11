import { FONT_STACK } from "@/lib/fonts";

export const STYLE = `
.cb{
  --cb-bg:#EDE3C8;--cb-mesh-a:#F8F1DF;--cb-mesh-b:#E2CD98;--cb-mesh-c:#F3E8CC;
  --cb-glass:rgba(255,251,240,.58);--cb-glass-2:rgba(255,251,240,.76);--cb-glass-3:rgba(255,253,246,.95);--cb-rim:rgba(255,253,246,.9);
  --cb-float:#FCF9F0;--cb-surface:#FCF9F0;--cb-surface-2:rgba(255,251,240,.55);
  --cb-well:rgba(23,18,10,.06);--cb-line:rgba(23,18,10,.1);--cb-line-2:rgba(23,18,10,.18);
  --cb-shadow:0 1px 0 rgba(255,255,255,.8) inset,0 22px 44px -30px rgba(70,48,10,.3);
  --cb-shadow-pop:0 24px 60px -18px rgba(40,28,6,.36),0 2px 6px rgba(40,28,6,.08);
  --cb-text:#16110A;--cb-muted:#51472F;--cb-faint:#645A42;
  --cb-primary:#16110A;--cb-primary-2:#C8A962;--cb-primary-ink:#16110A;--cb-primary-soft:#E6D9B6;
  --cb-pill:#0E0B07;--cb-on-pill:#F3E8D2;--cb-dock:#0E0B07;--cb-on-dock:#F3E8D2;
  --cb-sky:#0E0B07;--cb-mint:#FCF9F0;--cb-lemon:#E2D3A8;--cb-coral:#C8A962;--cb-accent:#C8A962;
  --cb-ocean:#0E0B07;--cb-oc-1:#C8A962;--cb-oc-2:#7A6230;--cb-oc-3:#F3E8D2;
  --cb-c1:#16110A;--cb-c2:#C8A962;--cb-c3:#85744F;--cb-c4:#9A7B33;--cb-c5:#C8C0A8;
  --cb-hatch:rgba(120,92,30,.22);--cb-hatch-bg:rgba(120,92,30,.05);
  --cb-lens-a:#EAD7A4;--cb-lens-b:#C8A962;--cb-lens-c:#7B5F26;
  --cb-heat-0:#E6DCC0;--cb-heat-1:#DCCB9E;--cb-heat-2:#CDB06A;--cb-heat-3:#8F7236;--cb-heat-4:#17120A;
  --cb-up:#1E6B52;--cb-up-soft:#D4EBDD;--cb-down:#A93C28;--cb-down-soft:#F6DED6;
  --cb-warn:#7D5409;--cb-warn-soft:#F2E4C2;--cb-sea:#5F4A18;--cb-sea-soft:#E7D9AE;
  color-scheme:light;color:var(--cb-text);background:var(--cb-bg);
  font-family:${FONT_STACK};
  font-size:14px;font-weight:500;line-height:1.45;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased;
}
.cb[data-theme="dark"]{
  --cb-bg:#080706;--cb-mesh-a:rgba(200,169,98,.2);--cb-mesh-b:rgba(200,169,98,.1);--cb-mesh-c:rgba(237,227,200,.06);
  --cb-glass:rgba(255,247,230,.045);--cb-glass-2:rgba(255,247,230,.08);--cb-glass-3:#241D12;--cb-rim:rgba(255,247,230,.075);
  --cb-float:#17130B;--cb-surface:#120F09;--cb-surface-2:rgba(255,247,230,.05);
  --cb-well:rgba(255,247,230,.065);--cb-line:rgba(255,247,230,.085);--cb-line-2:rgba(255,247,230,.16);
  --cb-shadow:0 1px 0 rgba(255,247,230,.05) inset,0 24px 48px -30px rgba(0,0,0,.8);
  --cb-shadow-pop:0 24px 60px -18px rgba(0,0,0,.75),0 0 0 1px rgba(255,247,230,.08);
  --cb-text:#F0E7D2;--cb-muted:#B5A98D;--cb-faint:#9A8F75;
  --cb-primary:#C8A962;--cb-primary-2:#E3CD94;--cb-primary-ink:#EDE3C8;--cb-primary-soft:rgba(200,169,98,.16);
  --cb-pill:#EDE3C8;--cb-on-pill:#0E0B07;--cb-dock:rgba(255,247,230,.08);--cb-on-dock:#EDE3C8;
  --cb-sky:#EDE3C8;--cb-mint:#F6EFDB;--cb-lemon:#D9C9A0;--cb-coral:#C8A962;
  --cb-ocean:#17130B;--cb-oc-1:#C8A962;--cb-oc-2:#7A6230;--cb-oc-3:#F3E8D2;
  --cb-c1:#EDE3C8;--cb-c2:#C8A962;--cb-c3:#8A7A55;--cb-c4:#E3CD94;--cb-c5:#5B5236;
  --cb-hatch:rgba(227,205,148,.22);--cb-hatch-bg:rgba(227,205,148,.05);
  --cb-lens-a:#F0DFAE;--cb-lens-b:#C8A962;--cb-lens-c:#8A6D2E;
  --cb-heat-0:#17130D;--cb-heat-1:#2D2514;--cb-heat-2:#5C4B26;--cb-heat-3:#9A7B3A;--cb-heat-4:#E8D49C;
  --cb-up:#6FD3AC;--cb-up-soft:rgba(111,211,172,.13);--cb-down:#F2937C;--cb-down-soft:rgba(242,147,124,.13);
  --cb-warn:#E8BD62;--cb-warn-soft:rgba(232,189,98,.13);--cb-sea:#E3CD94;--cb-sea-soft:rgba(227,205,148,.13);
  color-scheme:dark;
}
@layer components{
.cb *,.cb *::before,.cb *::after{box-sizing:border-box}
.cb button{cursor:pointer}
.cb :focus-visible{outline:2px solid var(--cb-text);outline-offset:2px}
.cb ::selection{background:var(--cb-accent);color:#16110A}
.cb-muted{color:var(--cb-muted)}.cb-faint{color:var(--cb-faint)}
.cb-hero{font-variant-numeric:proportional-nums}
.cb-pane{position:relative;min-width:0;border-radius:22px;background:var(--cb-glass);box-shadow:inset 0 0 0 1px var(--cb-rim),var(--cb-shadow)}
.cb-float{background:var(--cb-float);box-shadow:var(--cb-shadow-pop),inset 0 0 0 1px var(--cb-line)}
.cb-well{background:var(--cb-well)}
.cb-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;height:40px;padding:0 16px;border-radius:999px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);font-weight:600;font-size:13.5px;white-space:nowrap;transition:background-color .2s,color .2s}
.cb-btn:hover{background:var(--cb-glass-3)}
.cb-btn-ink{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:none}
.cb-btn-ink:hover{background:color-mix(in srgb,var(--cb-pill) 86%,var(--cb-accent))}
.cb-btn-ghost{background:transparent;box-shadow:none;color:var(--cb-muted)}
.cb-btn-ghost:hover{background:var(--cb-well);color:var(--cb-text)}
.cb-input{width:100%;height:40px;padding:0 14px;border:0;border-radius:14px;background:var(--cb-glass-2);box-shadow:inset 0 0 0 1px var(--cb-line-2);color:var(--cb-text);font:inherit;transition:box-shadow .2s}
.cb-input::placeholder{color:var(--cb-faint)}
.cb-input:focus{outline:none;box-shadow:inset 0 0 0 1.5px var(--cb-text)}
.cb-av{display:inline-grid;place-items:center;flex:none;border-radius:50%;font-weight:700;letter-spacing:.02em;background:rgba(200,169,98,.3);color:#4E3C10}
.cb[data-theme="dark"] .cb-av{background:rgba(200,169,98,.18);color:#E8D49C}
.cb-delta{display:inline-flex;align-items:center;gap:2px;height:20px;padding:0 7px 0 5px;border-radius:999px;background:var(--cb-up-soft);color:var(--cb-up);font-size:11px;font-weight:700}
.cb-delta.is-down{background:var(--cb-down-soft);color:var(--cb-down)}
.cb-delta.is-down svg{transform:rotate(180deg)}
.cb-tile{
  --cb-text:#16110A;--cb-muted:rgba(22,17,10,.78);--cb-faint:rgba(22,17,10,.7);
  --cb-well:rgba(22,17,10,.08);--cb-line:rgba(22,17,10,.12);--cb-line-2:rgba(22,17,10,.22);
  --cb-surface:rgba(255,251,240,.7);--cb-up:#1B5E4A;--cb-up-soft:rgba(255,251,240,.6);--cb-down:#8F3220;--cb-down-soft:rgba(255,251,240,.6);
  --cb-primary:#16110A;--cb-primary-ink:#16110A;--cb-c1:#16110A;--cb-c2:rgba(22,17,10,.3);--cb-c3:#16110A;--cb-rim:rgba(255,255,255,.4);
  color:var(--cb-text);border-radius:22px;
}
.cb-sky{background:var(--cb-sky)}.cb-mint{background:var(--cb-mint)}.cb-lemon{background:var(--cb-lemon)}.cb-coral{background:var(--cb-coral)}
.cb-ocean,.cb:not([data-theme="dark"]) .cb-sky{
  --cb-text:#F3E8D2;--cb-muted:rgba(243,232,210,.78);--cb-faint:rgba(243,232,210,.7);
  --cb-well:rgba(255,247,230,.12);--cb-line:rgba(255,247,230,.14);--cb-line-2:rgba(255,247,230,.24);
  --cb-surface:#0E0B07;--cb-up:#7FDDB6;--cb-up-soft:rgba(127,221,182,.16);--cb-down:#FFB3A1;--cb-down-soft:rgba(255,179,161,.16);
  --cb-primary:#F3E8D2;--cb-primary-ink:#F3E8D2;--cb-c1:var(--cb-oc-1);--cb-c2:var(--cb-oc-2);--cb-c3:var(--cb-oc-1);--cb-c4:var(--cb-oc-3);--cb-rim:rgba(255,247,230,.1);
  color:var(--cb-text);
}
.cb-ocean{background:var(--cb-ocean);border-radius:22px}
.cb[data-theme="dark"] .cb-ocean{box-shadow:inset 0 0 0 1px var(--cb-line)}
.cb-hatch{background:repeating-linear-gradient(-45deg,var(--cb-hatch) 0 2px,transparent 2px 7px),var(--cb-hatch-bg)}
.cb-lens{background:linear-gradient(180deg,var(--cb-lens-a),var(--cb-lens-b) 42%,var(--cb-lens-c));box-shadow:inset 0 1px 0 rgba(255,255,255,.35)}
.cb-tip{background:var(--cb-pill);color:var(--cb-on-pill);box-shadow:var(--cb-shadow-pop)}
.cb-tip .is-up{color:#7FDDB6}.cb-tip .is-down{color:#FFA593}
.cb[data-theme="dark"] .cb-tip .is-up{color:#08775a}.cb[data-theme="dark"] .cb-tip .is-down{color:#c22d34}
.cb-mesh i{position:absolute;border-radius:50%;filter:blur(60px);opacity:.95}
.cb-mesh i:nth-child(1){width:62vmax;height:62vmax;left:-18vmax;top:-24vmax;background:radial-gradient(closest-side,var(--cb-mesh-a),transparent);animation:cb-drift-a 26s ease-in-out infinite alternate}
.cb-mesh i:nth-child(2){width:70vmax;height:70vmax;right:-24vmax;bottom:-30vmax;background:radial-gradient(closest-side,var(--cb-mesh-b),transparent);animation:cb-drift-b 32s ease-in-out infinite alternate}
.cb-mesh i:nth-child(3){width:46vmax;height:46vmax;right:8vmax;top:-16vmax;background:radial-gradient(closest-side,var(--cb-mesh-c),transparent);animation:cb-drift-c 22s ease-in-out infinite alternate}
@keyframes cb-drift-a{to{transform:translate3d(8vmax,6vmax,0) scale(1.08)}}
@keyframes cb-drift-b{to{transform:translate3d(-7vmax,-5vmax,0) scale(1.1)}}
@keyframes cb-drift-c{to{transform:translate3d(-6vmax,7vmax,0) scale(.92)}}
.cb-ping::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1.5px solid currentColor;opacity:0;animation:cb-ping 2.2s cubic-bezier(.2,.6,.3,1) infinite}
@keyframes cb-ping{0%{transform:scale(.4);opacity:.9}80%,100%{transform:scale(1.5);opacity:0}}
.cb-dock-btn{position:relative;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;opacity:.74;transition:opacity .2s,background-color .2s}
.cb-dock-btn:hover,.cb-dock-btn:focus-visible,.cb-dock-btn[aria-current="page"],.cb-dock-btn[aria-expanded="true"]{opacity:1;background:rgba(255,247,230,.13)}
.cb-dock-btn:focus-visible{outline-color:var(--cb-on-dock)}
.cb-dock-btn[aria-current="page"]::after{content:'';position:absolute;right:3px;top:50%;width:5px;height:5px;margin-top:-2.5px;border-radius:50%;background:var(--cb-accent)}
.cb-tipr{position:absolute;left:calc(100% + 14px);top:50%;translate:0 -50%;padding:6px 10px;border-radius:10px;background:var(--cb-float);color:var(--cb-text);box-shadow:var(--cb-shadow-pop);font-size:12.5px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s}
.cb-dock-btn:hover .cb-tipr,.cb-dock-btn:focus-visible .cb-tipr{opacity:1}
@media (max-width:1023.98px){
  .cb-dock-btn[aria-current="page"]::after{right:auto;left:50%;top:auto;bottom:3px;margin:0 0 0 -2.5px}
  .cb-tipr{display:none}
}
.cb-scroll{scrollbar-width:thin;scrollbar-color:var(--cb-line-2) transparent}
.cb-noscroll{scrollbar-width:none}.cb-noscroll::-webkit-scrollbar{display:none}
.cb-row{transition:background-color .15s}
.cb-row:hover{background:var(--cb-surface-2)}
.cb-drop{display:grid;place-items:center;gap:10px;padding:34px 20px;border-radius:18px;border:1.5px dashed var(--cb-line-2);text-align:center;cursor:pointer;transition:background-color .2s,border-color .2s}
.cb-drop:hover,.cb-drop[data-over="true"]{background:var(--cb-well);border-color:var(--cb-text)}
.cb-scan{position:absolute;inset-inline:0;top:0;height:30%;background:linear-gradient(180deg,transparent,rgba(200,169,98,.45));animation:cb-scan 1.5s ease-in-out infinite}
@keyframes cb-scan{0%{transform:translateY(-100%)}100%{transform:translateY(340%)}}
@media (prefers-reduced-motion:reduce){.cb-mesh i,.cb-ping::after,.cb-scan{animation:none}}
}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
`;
