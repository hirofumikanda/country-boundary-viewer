export type Attribute = 'FEATURECLA' | 'FCLASS_JP';

/** 属性が設定されていないフィーチャを表す値 */
export const UNSET = '';

const CLASSES: Record<string, { label: string; color: string }> = {
  'International boundary (verify)': { label: '国際境界', color: '#1f5fd0' },
  'Disputed (please verify)': { label: '係争中', color: '#d62828' },
  'Indefinite (please verify)': { label: '不明確', color: '#e07b00' },
  'Line of control (please verify)': { label: '実効支配線', color: '#8e35b8' },
  'Overlay limit': { label: '重複区域の境界', color: '#008a7a' },
  'Indeterminant frontier': { label: '未確定の境界', color: '#7a4a21' },
  'Lease limit': { label: '租借地の境界', color: '#4a8c1c' },
  Unrecognized: { label: '未承認', color: '#e0309a' },
  'Claim boundary': { label: '主張する境界', color: '#0092c7' },
  [UNSET]: { label: '値なし', color: '#4b5563' },
};

/** 各属性がデータ中で実際に取る値 */
export const ATTRIBUTE_VALUES: Record<Attribute, string[]> = {
  FEATURECLA: [
    'International boundary (verify)',
    'Disputed (please verify)',
    'Indefinite (please verify)',
    'Line of control (please verify)',
    'Overlay limit',
    'Indeterminant frontier',
    'Lease limit',
    'Unrecognized',
  ],
  FCLASS_JP: [
    'International boundary (verify)',
    'Disputed (please verify)',
    'Claim boundary',
    'Unrecognized',
    UNSET,
  ],
};

export const labelOf = (value: string) => CLASSES[value]?.label ?? value;
export const colorOf = (value: string) => CLASSES[value]?.color ?? '#000000';
