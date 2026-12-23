import * as maplibregl from 'maplibre-gl';
import type { ExpressionSpecification, StyleSpecification } from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Protocol } from 'pmtiles';
import boundaryUrl from '../data/ne_10m_boundary.pmtiles?url';
import landUrl from '../data/ne_10m_land.pmtiles?url';
import { ATTRIBUTE_VALUES, type Attribute, UNSET, colorOf, labelOf } from './classes';
import { setupPanel } from './panel';
import './style.css';

// v6 は worker が別ファイルのため、Vite が解決した URL を明示する
maplibregl.setWorkerUrl(workerUrl);
maplibregl.addProtocol('pmtiles', new Protocol().tile);

const pmtilesUrl = (url: string) => `pmtiles://${new URL(url, location.href).href}`;

const valueOf = (attribute: Attribute): ExpressionSpecification => [
  'coalesce',
  ['get', attribute],
  UNSET,
];

const highlightFilter = (attribute: Attribute, values: string[]): ExpressionSpecification => [
  'in',
  valueOf(attribute),
  ['literal', values],
];

const highlightColor = (attribute: Attribute) =>
  [
    'match',
    valueOf(attribute),
    ...ATTRIBUTE_VALUES[attribute].flatMap((value) => [value, colorOf(value)]),
    '#000000',
  ] as unknown as ExpressionSpecification;

const BASE_COLOR = '#6b7280';
const DIMMED_COLOR = '#b9b9b0';

const style: StyleSpecification = {
  version: 8,
  sources: {
    land: {
      type: 'vector',
      url: pmtilesUrl(landUrl),
      attribution:
        '<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth</a>',
    },
    boundary: { type: 'vector', url: pmtilesUrl(boundaryUrl) },
  },
  layers: [
    { id: 'sea', type: 'background', paint: { 'background-color': '#cfe0ea' } },
    {
      id: 'land',
      type: 'fill',
      source: 'land',
      'source-layer': 'land',
      // (0, 0) にあるダミーのポリゴンを除く
      filter: ['!=', ['get', 'featurecla'], 'Null island'],
      paint: { 'fill-color': '#f6f4ec' },
    },
    {
      id: 'boundary',
      type: 'line',
      source: 'boundary',
      'source-layer': 'boundary',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': BASE_COLOR,
        'line-width': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 8, 1.5],
      },
    },
    {
      id: 'boundary-highlight',
      type: 'line',
      source: 'boundary',
      'source-layer': 'boundary',
      filter: highlightFilter('FEATURECLA', []),
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': highlightColor('FEATURECLA'),
        'line-width': ['interpolate', ['linear'], ['zoom'], 0, 2, 8, 5],
      },
    },
  ],
};

const map = new maplibregl.Map({
  container: 'map',
  style,
  center: [60, 25],
  zoom: 2,
  maxZoom: 12,
  hash: true,
});
map.addControl(new maplibregl.NavigationControl(), 'top-right');
map.addControl(new maplibregl.ScaleControl(), 'bottom-right');

function popupContent(properties: Record<string, unknown>) {
  const dl = document.createElement('dl');
  const classText = (value: unknown) =>
    value ? `${labelOf(String(value))} (${value})` : '値なし';
  const rows = [
    ['左側', String(properties.ADM0_LEFT ?? '値なし')],
    ['右側', String(properties.ADM0_RIGHT ?? '値なし')],
    ['FEATURECLA', classText(properties.FEATURECLA)],
    ['FCLASS_JP', classText(properties.FCLASS_JP)],
  ];
  for (const [term, description] of rows) {
    const dt = document.createElement('dt');
    dt.textContent = term;
    const dd = document.createElement('dd');
    dd.textContent = description;
    dl.append(dt, dd);
  }
  return dl;
}

// 細い線でも選択しやすいよう、周囲数ピクセルを含めて検索する
function boundaryAt({ x, y }: maplibregl.Point) {
  return map.queryRenderedFeatures(
    [
      [x - 4, y - 4],
      [x + 4, y + 4],
    ],
    { layers: ['boundary-highlight', 'boundary'] },
  )[0];
}

map.on('load', () => {
  setupPanel((attribute, values) => {
    map.setFilter('boundary-highlight', highlightFilter(attribute, values));
    map.setPaintProperty('boundary-highlight', 'line-color', highlightColor(attribute));
    map.setPaintProperty('boundary', 'line-color', values.length ? DIMMED_COLOR : BASE_COLOR);
  });

  map.on('click', (e) => {
    const feature = boundaryAt(e.point);
    if (!feature) return;
    new maplibregl.Popup({ maxWidth: '340px' })
      .setLngLat(e.lngLat)
      .setDOMContent(popupContent(feature.properties))
      .addTo(map);
  });
  map.on('mousemove', (e) => {
    map.getCanvas().style.cursor = boundaryAt(e.point) ? 'pointer' : '';
  });
});
