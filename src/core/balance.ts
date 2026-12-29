// Each triplet is a hall, a crossing and a keeper. Pressure dips after
// encounters. The last two columns replace the ordinary mob pool in a duel.
// Guardian health is measured per weighted character before the coda.
const curve = [
  //  life   harm   clock  health  toll
  [ 1.21,  0.84,  0.77,     0,     0],
  [ 1.35,  0.86,  0.82,     0,     0],
  [ 1.23,  0.94,  0.93, 15.25,    39],

  [ 1.86,  1.12,  0.93,     0,     0],
  [ 2.37,  1.32,  1.04,     0,    36],
  [ 1.72,  1.12,  1.02,  25.5,    53],

  [ 3.16,  1.30,  1.03,     0,     0],
  [ 3.39,  1.51,  1.10,     0,    50],
  [ 2.22,  1.15,  1.04,  34.8,    65],

  [ 3.53,  1.50,  1.06,     0,     0],
  [ 3.78,  1.56,  1.09,     0,    57],
  [ 2.73,  1.36,  1.08,    49,    85],

  [ 3.74,  1.46,  1.03,     0,     0],
  [ 4.00,  1.52,  1.07,     0,    53],
  [ 2.81,  1.40,  1.09,    45,    73],

  [ 5.35,  1.80,  1.13,     0,     0],
  [ 6.68,  1.90,  1.21,     0,    71],
  [ 3.13,  1.55,  1.16,    57,    95],
]
export const pressure=curve.map(([life,harm,speed,guardian,toll])=>({life,harm,speed,guardian,toll}))
