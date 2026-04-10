import type { SimStore } from '../store/useSimStore';

function realOrbitalLegend(s: SimStore): string {
  const n = s.n;
  const au = '\\mathrm{a.u.}';
  const R = `R_{${n},\\ell}(r)`;
  switch (s.orbitalShape) {
    case 's':
      return `\\psi \\propto ${R}\\;(\\ell{=}0)\\;[${au}]`;
    case 'pz':
      return `\\psi \\propto ${R}\\,\\cos\\theta\\quad (${n}\\mathrm{p}_z)\\;[${au}]`;
    case 'px':
      return `\\psi \\propto ${R}\\,\\sin\\theta\\cos\\varphi\\quad (${n}\\mathrm{p}_x)\\;[${au}]`;
    case 'py':
      return `\\psi \\propto ${R}\\,\\sin\\theta\\sin\\varphi\\quad (${n}\\mathrm{p}_y)\\;[${au}]`;
    case 'dz2':
      return `\\psi \\propto ${R}\\,\\tfrac{1}{2}(3\\cos^2\\theta-1)\\quad (${n}\\mathrm{d}_{z^2})\\;[${au}]`;
    case 'dx2y2':
      return `\\psi \\propto ${R}\\,\\sin^2\\theta\\cos2\\varphi\\quad (${n}\\mathrm{d}_{x^2-y^2})\\;[${au}]`;
    case 'dxy':
      return `\\psi \\propto ${R}\\,\\sin^2\\theta\\sin2\\varphi\\quad (${n}\\mathrm{d}_{xy})\\;[${au}]`;
    case 'dxz':
      return `\\psi \\propto ${R}\\,\\sin\\theta\\cos\\theta\\cos\\varphi\\quad (${n}\\mathrm{d}_{xz})\\;[${au}]`;
    case 'dyz':
      return `\\psi \\propto ${R}\\,\\sin\\theta\\cos\\theta\\sin\\varphi\\quad (${n}\\mathrm{d}_{yz})\\;[${au}]`;
    default:
      return '';
  }
}

export function buildLatex(s: SimStore): string {
  const au = '\\mathrm{a.u.}';
  if (s.mode === 'orbital') {
    if (s.orbitalShape) {
      return (
        '\\displaystyle ' +
        realOrbitalLegend(s) +
        '\\\\\\rho=|\\psi|^2\\;\\text{(viridis)}'
      );
    }
    return (
      '\\displaystyle ' +
      `\\psi_{${s.n},\\,${s.l},\\,${s.m}}(r,\\theta,\\varphi) = ` +
      `R_{${s.n},\\,${s.l}}(r)\\,Y_{${s.l}}^{${s.m}}(\\theta,\\varphi)\\;[${au}]\\\\` +
      '\\rho(r,\\theta)=|\\psi|^2\\;\\text{(viridis),}\\ r\\le r_{\\max}(n)'
    );
  }
  if (s.mode === 'bessel') {
    return (
      '\\displaystyle ' +
      `\\psi \\propto J_{${s.besselM}}\\!\\Bigl(\\frac{j_{${s.besselM},${s.besselS}}\\,r}{R}\\Bigr)\\,e^{i${s.besselM}\\varphi}\\\\` +
      `\\rho=|\\psi|^2,\\ r\\le R=${s.besselR.toFixed(1)}\\;[${au}]`
    );
  }
  const L = s.stringL.toFixed(1);
  if (s.dim === 1) {
    return (
      `\\psi(x)=\\sin\\!\\Bigl(\\frac{${s.stringN}\\pi x}{L}\\Bigr),\\ x\\in[0,L],\\ L=${L}`
    );
  }
  if (s.dim === 2) {
    return (
      `\\psi(x,y)=\\sin\\!\\Bigl(\\frac{${s.stringN}\\pi x}{L}\\Bigr)` +
      `\\sin\\!\\Bigl(\\frac{${s.stringN}\\pi y}{L}\\Bigr)`
    );
  }
  return (
    `\\psi(x,y,z)=\\sin\\!\\Bigl(\\frac{${s.stringN}\\pi x}{L}\\Bigr)` +
    `\\sin\\!\\Bigl(\\frac{${s.stringN}\\pi y}{L}\\Bigr)` +
    `\\sin\\!\\Bigl(\\frac{${s.stringN}\\pi z}{L}\\Bigr)`
  );
}
