function buildIceMob(type, art) {
  switch (type) {
    case 's': return buildIceMote(art);
    case 'r': return buildIceAcolyte(art);
    case 'l': return buildIceRay(art);
    case 't': return buildIceTusk(art);
  }
}

// A closed crystalline shard with an irregular rim and separate ridges on its two faces.
// Painting individual triangles keeps faceted ice readable without transparency sorting issues.
function addIceShard(art, node, rim, crest, back, colors, backColor) {
  const a = new THREE.Vector3(...rim[0]);
  const edge = new THREE.Vector3(...rim[1]).sub(a);
  const face = new THREE.Vector3(...crest).sub(a);
  const outside = new THREE.Vector3(...crest).sub(new THREE.Vector3(...back));
  const reverse = edge.cross(face).dot(outside) < 0;
  const patches = new Map();
  function triangle(color, p, q, r) {
    if (!patches.has(color)) patches.set(color, []);
    patches.get(color).push(...p, ...q, ...r);
  }
  for (let i = 0; i < rim.length; i++) {
    const p = rim[i];
    const q = rim[(i + 1) % rim.length];
    triangle(colors[i % colors.length], reverse ? q : p, reverse ? p : q, crest);
    triangle(backColor, reverse ? p : q, reverse ? q : p, back);
  }
  for (const [color, vertices] of patches) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    art.part(node, geo, color);
  }
}
