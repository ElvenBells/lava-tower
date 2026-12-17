function buildVoidMob(type, art) {
  switch (type) {
    case 's': return buildVoidMoth(art);
    case 't': return buildVoidJelly(art);
    case 'l': return buildVoidLeaper(art);
    case 'r': return buildVoidEye(art);
  }
}
