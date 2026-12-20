// Estúdio: o ambiente que a lata reflete. Caixa de luz larga à esquerda, vão escuro à direita do centro e uma faixa de
// recorte atrás à direita; é ele que desenha o volume do metal.
import * as THREE from 'three';

export function estudio(renderer, { intensidade = 1 } = {}) {
  const cena = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { uF: { value: intensidade } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: /* glsl */`
      varying vec3 vD; uniform float uF;
      float caixa(float v, float a, float b, float s){ return smoothstep(a-s, a+s, v) * (1. - smoothstep(b-s, b+s, v)); }
      void main(){
        vec3 d = normalize(vD);
        float ang = degrees(atan(d.x, d.z));           // 0 = câmera, + = direita
        float alt = degrees(asin(clamp(d.y,-1.,1.)));
        float meio = caixa(alt, -52., 58., 16.);
        float l = .055;
        l += .34 * caixa(ang, -38., 16., 14.) * caixa(alt, -40., 50., 26.);       // frente, bem de leve
        l += 2.1 * caixa(ang, -118., -56., 10.) * meio;                              // caixa larga à esquerda
        l += 1.1 * caixa(ang, -150., -128., 6.) * meio;
        l += 3.6 * caixa(ang, 98., 134., 7.) * meio;                                 // recorte atrás à direita
        l += .9 * caixa(ang, 148., 182., 10.) * meio;
        l += 2.4 * smoothstep(52., 84., alt);                                        // teto
        l += .22 * smoothstep(-30., -80., alt);                                      // chão
        vec3 cor = mix(vec3(1.,.985,.955), vec3(.94,.975,1.), smoothstep(-80.,120.,ang));
        gl_FragColor = vec4(cor * l * uF, 1.);
      }`,
  });
  cena.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), mat));
  const pm = new THREE.PMREMGenerator(renderer);
  const alvo = pm.fromScene(cena, 0.012, 0.1, 100);
  pm.dispose(); mat.dispose();
  return alvo.texture;
}

// A floresta de estúdio que a lata reflete na hero: o set verde em volta (samambaias e musgo), a névoa clara no fundo
// (atrás da lata, ela acende a borda do metal), o facho de luz que cai do alto e o chão de musgo. Duas faixas de luz,
// como num set de comercial, desenham o volume: uma larga à esquerda e um recorte estreito atrás à direita. Mesma
// convenção do estúdio: 0 grau = para a câmera, + = direita.
export function florestaEnv(renderer) {
  const cena = new THREE.Scene();
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: /* glsl */`
      varying vec3 vD;
      float caixa(float v, float a, float b, float s){ return smoothstep(a-s, a+s, v) * (1. - smoothstep(b-s, b+s, v)); }
      void main(){
        vec3 d = normalize(vD);
        float ang = degrees(atan(d.x, d.z)), alt = degrees(asin(clamp(d.y, -1., 1.)));
        float folha = .5 + .5 * sin(radians(ang) * 13. + 1.3) * sin(radians(alt) * 9. + .4);   // samambaias em volta
        vec3 c = mix(vec3(.05, .1, .07), vec3(.13, .24, .15), folha) * (1. - smoothstep(35., 70., alt) * .4);
        float atras = 180. - abs(ang);                                                  // 0 = o fundo do set
        c += vec3(.55, .7, .64) * exp(-pow(atras / 40., 2.)) * exp(-pow((alt - 8.) / 26., 2.));
        c += vec3(.9, 1., .95) * 1.5 * smoothstep(34., 84., alt);                       // o facho que cai do alto
        float meio = caixa(alt, -40., 52., 16.);
        c += vec3(.9, .98, .94) * 1.35 * caixa(ang, -112., -58., 11.) * meio;
        c += vec3(.85, .98, .92) * 2.1 * caixa(ang, 100., 130., 6.) * meio;
        c = mix(c, vec3(.08, .14, .08), smoothstep(-6., -45., alt));                     // chão de musgo
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  cena.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), mat));
  const pm = new THREE.PMREMGenerator(renderer);
  const alvo = pm.fromScene(cena, 0.012, 0.1, 100);
  pm.dispose(); mat.dispose();
  return alvo.texture;
}
