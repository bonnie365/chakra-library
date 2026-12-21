import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function buildEnv() {
  const byId = new Map();
  function el(tag, classes = []) {
    const attrs = new Map();
    const listeners = new Map();
    const children = [];
    const classSet = new Set(classes);
    let _id = "";
    const node = {
      tagName: tag.toUpperCase(),
      type: "",
      style: {},
      parentNode: null,
      children,
      get id() { return _id; },
      set id(v) { _id = String(v); byId.set(_id, node); },
      get childElementCount() { return children.length; },
      get firstChild() { return children[0] ?? null; },
      get nextSibling() { return node.nextElementSibling; },
      get nextElementSibling() {
        if (!node.parentNode) return null;
        const idx = node.parentNode.children.indexOf(node);
        return idx >= 0 ? (node.parentNode.children[idx + 1] ?? null) : null;
      },
      classList: {
        contains: (c) => classSet.has(c),
        add: (c) => classSet.add(c),
        remove: (c) => classSet.delete(c),
      },
      set className(v) {
        classSet.clear();
        for (const c of String(v).split(/\s+/).filter(Boolean)) classSet.add(c);
      },
      get className() { return Array.from(classSet).join(" "); },
      setAttribute(k, v) { attrs.set(k, String(v)); if (k === "id") node.id = v; },
      getAttribute(k) { return k === "id" && _id ? _id : (attrs.has(k) ? attrs.get(k) : null); },
      hasAttribute(k) { return attrs.has(k) || (k === "id" && Boolean(_id)); },
      appendChild(child) {
        if (child.parentNode) {
          const old = child.parentNode.children.indexOf(child);
          if (old >= 0) child.parentNode.children.splice(old, 1);
        }
        child.parentNode = node;
        children.push(child);
        return child;
      },
      insertBefore(child, ref) {
        child.parentNode = node;
        const idx = ref ? children.indexOf(ref) : -1;
        if (idx === -1) children.push(child);
        else children.splice(idx, 0, child);
        return child;
      },
      getElementsByClassName(cls) {
        const wanted = cls.split(/\s+/).filter(Boolean);
        const out = [];
        const walk = (cur) => {
          for (const c of cur.children) {
            if (wanted.every((w) => c.classList.contains(w))) out.push(c);
            walk(c);
          }
        };
        walk(node);
        return out;
      },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      click() {
        for (const fn of listeners.get("click") ?? []) {
          fn({ target: node, stopPropagation() {}, preventDefault() {} });
        }
      },
    };
    return node;
  }

  const body = el("body");
  const acc = el("div", ["ui", "accordion"]);
  const item = el("div", ["item"]);
  const heading = el("div", ["ui", "sub-heading"]);
  const panel = el("div", ["ui", "description"]);
  item.appendChild(heading);
  item.appendChild(panel);
  acc.appendChild(item);
  body.appendChild(acc);

  const imgAcc = el("div", ["ui", "image-accordion"]);
  const imgItem = el("div", ["item"]);
  const imgContent = el("div", ["content"]);
  const imgHeading = el("div", ["ui", "sub-heading"]);
  const imgPanel = el("div", ["ui", "description"]);
  imgContent.appendChild(imgHeading);
  imgContent.appendChild(imgPanel);
  imgItem.appendChild(imgContent);
  imgAcc.appendChild(imgItem);
  body.appendChild(imgAcc);

  const document = {
    body,
    createElement: (t) => el(t),
    getElementById: (id) => byId.get(id) ?? null,
    querySelectorAll(sel) {
      if (sel === ".ui.accordion") return [acc];
      if (sel === ".ui.image-accordion") return [imgAcc];
      return [];
    },
  };
  return { document, heading, panel, imgHeading, imgPanel };
}

test('accordion headings become buttons with aria-expanded and aria-controls', () => {
  const { document, heading, panel, imgHeading, imgPanel } = buildEnv();
  const code = fs.readFileSync('library/javascript/components/accordion.js', 'utf8');
  vm.runInNewContext(code, { document, console });

  const btn = heading.children[0];
  assert.equal(btn.tagName, 'BUTTON');
  assert.equal(btn.type, 'button');
  assert.equal(btn.getAttribute('aria-expanded'), 'false');
  assert.equal(document.getElementById(btn.getAttribute('aria-controls')), panel);
  assert.equal(panel.style.display, 'none');

  btn.click();
  assert.equal(btn.getAttribute('aria-expanded'), 'true');
  assert.equal(panel.style.display, 'block');

  btn.click();
  assert.equal(btn.getAttribute('aria-expanded'), 'false');
  assert.equal(panel.style.display, 'none');

  const imgBtn = imgHeading.children[0];
  assert.equal(imgBtn.tagName, 'BUTTON');
  assert.equal(imgBtn.getAttribute('aria-expanded'), 'false');
  imgBtn.click();
  assert.equal(imgBtn.getAttribute('aria-expanded'), 'true');
  assert.equal(imgPanel.style.display, 'block');
});

test('accordion CSS defines :focus-visible outline rules', () => {
  const normalCss = fs.readFileSync('library/css/components/normal-accordion.css', 'utf8');
  const imageCss = fs.readFileSync('library/css/components/image-accordion.css', 'utf8');
  assert.match(normalCss, /\.accordion-trigger:focus-visible/);
  assert.match(imageCss, /\.accordion-trigger:focus-visible/);
});
