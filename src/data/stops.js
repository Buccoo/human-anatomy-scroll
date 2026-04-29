// Five narrative stops for the muscular anatomy experience.
// anchor = local 3D position on the model (relative to model height H)
// shape  = ellipse half-extents in world units {rx, ry} for the highlight blob
// names  = keyword fragments to match against mesh names in the GLB

export const STOPS = [
  {
    id: 'stop-1',
    index: '01',
    name: 'Deltoide',
    nameItalic: '',
    latin: 'Musculus deltoideus',
    side: 'right',
    style: 'bracket',
    focusY: 0.83,
    rotY: -0.35,
    anchor: { x: 0.42, y: 0.85, z: 0.05 },
    shape: { rx: 0.22, ry: 0.22 },
    names: ['deltoid', 'deltoide', 'spalla', 'shoulder'],
    head: '// muscle.id 01',
    rows: [
      {
        k: 'Funzione',
        v: '<b>Abduzione</b> dell’arto superiore oltre i 15°; assiste flessione anteriore e estensione posteriore.',
      },
      { k: 'Origine', v: 'Clavicola laterale, acromion, spina della scapola.' },
      { k: 'Inserzione', v: 'Tuberosità deltoidea dell’omero.' },
    ],
    foot: [
      { k: 'FIBRE', v: 'Type II' },
      { k: 'INNERV.', v: 'N. ascellare' },
    ],
  },
  {
    id: 'stop-2',
    index: '02',
    name: 'Pettorale',
    nameItalic: 'maggiore',
    latin: 'Musculus pectoralis major',
    side: 'left',
    style: 'glass',
    focusY: 0.72,
    rotY: 0.10,
    anchor: { x: 0.0, y: 0.74, z: 0.20 },
    shape: { rx: 0.55, ry: 0.28 },
    names: ['pectoral', 'pettoral', 'chest', 'pecs', 'torso'],
    head: '// muscle.id 02',
    rows: [
      {
        k: 'Funzione',
        v: '<b>Adduzione</b> e rotazione mediale dell’omero; essenziale nella spinta orizzontale.',
      },
      { k: 'Origine', v: 'Clavicola, sterno, cartilagini costali I–VI.' },
      { k: 'Inserzione', v: 'Cresta del tubercolo maggiore dell’omero.' },
    ],
    foot: [
      { k: 'VOL.', v: '~ 290 cm³' },
      { k: 'INNERV.', v: 'NN. pettorali' },
    ],
  },
  {
    id: 'stop-3',
    index: '03',
    name: 'BICIPITE',
    nameItalic: 'BRACHIALE',
    latin: '$ probe --target=biceps_brachii',
    side: 'right',
    style: 'terminal',
    focusY: 0.60,
    rotY: -0.55,
    anchor: { x: 0.50, y: 0.62, z: 0.10 },
    shape: { rx: 0.18, ry: 0.32 },
    names: ['bicep', 'biceps', 'arm', 'upperarm', 'upper_arm'],
    head: '// muscle.id 03',
    rows: [
      {
        k: '> func',
        v: '<b>Flessione</b> del gomito e supinazione dell’avambraccio.',
      },
      {
        k: '> orig',
        v: 'Capo lungo: tubercolo sopraglenoideo. Capo breve: processo coracoideo.',
      },
      { k: '> ins', v: 'Tuberosità del radio · aponeurosi bicipitale.' },
    ],
    foot: [
      { k: 'STATUS', v: 'OK' },
      { k: 'INNERV.', v: 'N. muscolocutaneo' },
    ],
  },
  {
    id: 'stop-4',
    index: '04',
    name: 'Retto',
    nameItalic: 'addominale',
    latin: 'Musculus rectus abdominis',
    side: 'left',
    style: 'diagram',
    focusY: 0.46,
    rotY: 0.15,
    anchor: { x: 0.0, y: 0.50, z: 0.20 },
    shape: { rx: 0.28, ry: 0.42 },
    names: ['abdomin', 'rectus', 'abs', 'stomach', 'belly', 'abdomen'],
    head: '// muscle.id 04',
    rows: [
      {
        k: 'Funzione',
        v: '<b>Flessione</b> del tronco; stabilizza il bacino e comprime i visceri.',
      },
      { k: 'Origine', v: 'Cresta pubica e sinfisi.' },
      { k: 'Inserzione', v: 'Cartilagini costali V–VII · processo xifoideo.' },
    ],
    foot: [
      { k: 'SEGM.', v: '4–6' },
      { k: 'INNERV.', v: 'NN. intercostali T7–T12' },
    ],
  },
  {
    id: 'stop-5',
    index: '05',
    name: 'Quadricipite',
    nameItalic: 'femorale',
    latin: 'Musculus quadriceps femoris',
    side: 'right',
    style: 'bracket',
    focusY: 0.22,
    rotY: -0.10,
    anchor: { x: 0.18, y: 0.30, z: 0.18 },
    shape: { rx: 0.30, ry: 0.55 },
    names: ['quadricep', 'quadriceps', 'quad', 'thigh', 'femur', 'leg', 'upperleg'],
    head: '// muscle.id 05',
    rows: [
      {
        k: 'Funzione',
        v: '<b>Estensione</b> del ginocchio; il retto del femore concorre alla flessione dell’anca.',
      },
      {
        k: 'Capi',
        v: 'Retto femorale · vasto laterale · vasto mediale · vasto intermedio.',
      },
      { k: 'Inserzione', v: 'Tuberosità tibiale via tendine rotuleo.' },
    ],
    foot: [
      { k: 'VOL.', v: '~ 1.9 dm³' },
      { k: 'INNERV.', v: 'N. femorale' },
    ],
  },
];
