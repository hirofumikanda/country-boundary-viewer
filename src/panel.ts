import { ATTRIBUTE_VALUES, type Attribute, UNSET, colorOf, labelOf } from './classes';

type OnChange = (attribute: Attribute, values: string[]) => void;

const ATTRIBUTES = Object.keys(ATTRIBUTE_VALUES) as Attribute[];

function createOption(type: 'radio' | 'checkbox', name: string, value: string) {
  const label = document.createElement('label');
  const input = document.createElement('input');
  input.type = type;
  input.name = name;
  input.value = value;
  label.append(input);
  return { label, input };
}

export function setupPanel(onChange: OnChange) {
  const attributesEl = document.querySelector<HTMLElement>('#attributes')!;
  const valuesEl = document.querySelector<HTMLElement>('#values')!;

  let attribute: Attribute = 'FEATURECLA';
  // 属性を切り替えても選択を保持する
  const selected: Record<Attribute, Set<string>> = {
    FEATURECLA: new Set(),
    FCLASS_JP: new Set(),
  };

  const notify = () => onChange(attribute, [...selected[attribute]]);

  const renderValues = () => {
    valuesEl.querySelectorAll('label').forEach((el) => el.remove());
    for (const value of ATTRIBUTE_VALUES[attribute]) {
      const { label, input } = createOption('checkbox', 'value', value);
      input.checked = selected[attribute].has(value);
      input.addEventListener('change', () => {
        if (input.checked) selected[attribute].add(value);
        else selected[attribute].delete(value);
        notify();
      });

      const swatch = document.createElement('span');
      swatch.className = 'swatch';
      swatch.style.background = colorOf(value);

      const text = document.createElement('span');
      text.textContent = labelOf(value);
      if (value !== UNSET) {
        const raw = document.createElement('small');
        raw.textContent = value;
        text.append(raw);
      }

      label.append(swatch, text);
      valuesEl.append(label);
    }
  };

  for (const name of ATTRIBUTES) {
    const { label, input } = createOption('radio', 'attribute', name);
    input.checked = name === attribute;
    input.addEventListener('change', () => {
      attribute = name;
      renderValues();
      notify();
    });
    label.append(name);
    attributesEl.append(label);
  }

  const setAll = (values: string[]) => {
    selected[attribute] = new Set(values);
    renderValues();
    notify();
  };
  document
    .querySelector('#select-all')!
    .addEventListener('click', () => setAll(ATTRIBUTE_VALUES[attribute]));
  document.querySelector('#clear')!.addEventListener('click', () => setAll([]));

  renderValues();
}
