// A cor da tecla é a do dedo que a aperta, igual ao teclado
export const dedoDe = c => {
  const k = c.toLowerCase().normalize('NFD')[0];
  return c === ' '
    ? 'f1'
    : 'qaz1'.includes(k) && c !== 'ç'
      ? 'f5'
      : 'wsx2'.includes(k)
        ? 'f4'
        : 'edc3'.includes(k) && c !== 'ç'
          ? 'f3'
          : 'rfvtgb45'.includes(k)
            ? 'f2e'
            : 'yhnujm67'.includes(k)
              ? 'f2d'
              : 'ik,8'.includes(k)
                ? 'f3'
                : 'ol.9'.includes(k)
                  ? 'f4'
                  : 'f5';
};
