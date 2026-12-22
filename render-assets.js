// Optional render assets. Original scene remains the fallback.
// Textures and HDR: Poly Haven CC0. CarConcept: CC BY 4.0; see ATTRIBUTIONS.
(() => {
    const textures = new THREE.TextureLoader();
    function pack(mat, name, rx, ry) {
        const root = './' + name + '_';
        const maps = {map:'diff', normalMap:'nor_gl', roughnessMap:'rough'};
        const loaded = {}; let count = 0, failed = false;
        Object.entries(maps).forEach(([slot, suffix]) => textures.load(root + suffix + '_1k.jpg', t => {
            t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
            t.encoding = slot === 'map' ? THREE.sRGBEncoding : THREE.LinearEncoding;
            loaded[slot] = t; if (++count === 3 && !failed) { Object.assign(mat, loaded); mat.bumpMap = null; mat.needsUpdate = true; }
        }, undefined, e => { failed = true; console.warn('Texture pack failed:', name, e); }));
    }
    if (typeof grassM !== 'undefined') pack(grassM, 'grass_ground', 64, 64);
    if (typeof roadM !== 'undefined') pack(roadM, 'clean_asphalt', 11, 11);
    if (typeof stM !== 'undefined') pack(stM, 'stone_wall', 10, 3);
    if (typeof roofM !== 'undefined') pack(roofM, 'roof_tiles', 1, 1);
    function loadHelper(name, ready) {
        const tag = document.createElement('script');
        tag.src = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/' + name + '.js';
        tag.onload = ready; tag.onerror = () => console.warn('Loader unavailable:', name);
        document.head.appendChild(tag);
    }
    loadHelper('RGBELoader', () => { if (!THREE.RGBELoader) return; new THREE.RGBELoader().setDataType(THREE.UnsignedByteType).load('./qwantani_sunset_2k.hdr', hdr => { const pmrem = new THREE.PMREMGenerator(R); S.environment = pmrem.fromEquirectangular(hdr).texture; hdr.dispose(); pmrem.dispose(); }, undefined, e => console.warn('HDR failed:', e)); });
    function installCars(gltf) {
        const root = gltf.scene || gltf.scenes[0]; if (!root) return;
        let box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
        if (size.z > size.x) { root.rotation.y += Math.PI / 2; root.updateMatrixWorld(true); box.setFromObject(root); box.getSize(size); }
        if (!Number.isFinite(size.x) || size.x <= 0) return;
        root.scale.multiplyScalar(3.8 / size.x); root.updateMatrixWorld(true); box.setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        root.position.x -= center.x; root.position.z -= center.z; root.position.y -= box.min.y;
        root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    for (const [i, g] of CP.children.filter(o => o.name === 'UniVerseCar').entries()) { const originals = g.children.slice(); const car = root.clone(true); const colour = [0xa90000, 0x24456a, 0xbabec2, 0x383d42, 0x8a7965][i % 5]; car.traverse(o => { if (o.isMesh && o.material && o.material.name === 'Paint 1 Carmine') { o.material = o.material.clone(); o.material.color.setHex(colour); } }); g.add(car); originals.forEach(o => { o.visible = false; }); }
    
    }
    loadHelper('GLTFLoader', () => { if (!THREE.GLTFLoader) return; new THREE.GLTFLoader().load('./CarConcept.glb', installCars, undefined, e => console.warn('Car GLB failed:', e)); });
})();