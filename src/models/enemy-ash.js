function buildAshMob(type, art) {
  switch (type) {
    case 's': return buildAshEmber(art);
    case 'r': return buildAshBrazier(art);
    case 'l': return buildAshLeaper(art);
    case 't': return buildAshScorpion(art);
  }
}

function addAshFlame(art, node, base, bend, tip, radius) {
  art.spike(node, base, bend, radius * 0.72, radius, 0xd83a0b, true, 5);
  art.spike(node, bend, tip, radius, 0, 0xff6914, true, 5);
  const heart = [(bend[0] + tip[0]) * 0.5, (bend[1] + tip[1]) * 0.5, (bend[2] + tip[2]) * 0.5 + 0.04];
  art.spike(node, [bend[0], bend[1] - radius * 0.35, bend[2] + radius * 0.87], heart, radius * 0.62, 0, 0xffbb35, true, 4);
}

