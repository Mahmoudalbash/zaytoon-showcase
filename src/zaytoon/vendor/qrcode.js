const qrcode = function (e, t) {
  let r = e,
    o = QR_LEVEL[t],
    i = null,
    l = 0,
    u = null,
    c = [],
    f = {},
    m = function (C, O) {
      ((l = r * 4 + 17),
        (i = (function (T) {
          let A = new Array(T);
          for (let B = 0; B < T; B += 1) {
            A[B] = new Array(T);
            for (let M = 0; M < T; M += 1) A[B][M] = null;
          }
          return A;
        })(l)),
        p(0, 0),
        p(l - 7, 0),
        p(0, l - 7),
        v(),
        S(),
        b(C, O),
        r >= 7 && w(C),
        u == null && (u = I(r, o, c)),
        x(u, O));
    },
    p = function (C, O) {
      for (let T = -1; T <= 7; T += 1)
        if (!(C + T <= -1 || l <= C + T))
          for (let A = -1; A <= 7; A += 1)
            O + A <= -1 ||
              l <= O + A ||
              ((0 <= T && T <= 6 && (A == 0 || A == 6)) ||
              (0 <= A && A <= 6 && (T == 0 || T == 6)) ||
              (2 <= T && T <= 4 && 2 <= A && A <= 4)
                ? (i[C + T][O + A] = true)
                : (i[C + T][O + A] = false));
    },
    y = function () {
      let C = 0,
        O = 0;
      for (let T = 0; T < 8; T += 1) {
        m(true, T);
        let A = QRUtil.getLostPoint(f);
        (T == 0 || C > A) && ((C = A), (O = T));
      }
      return O;
    },
    S = function () {
      for (let C = 8; C < l - 8; C += 1) i[C][6] == null && (i[C][6] = C % 2 == 0);
      for (let C = 8; C < l - 8; C += 1) i[6][C] == null && (i[6][C] = C % 2 == 0);
    },
    v = function () {
      let C = QRUtil.getPatternPosition(r);
      for (let O = 0; O < C.length; O += 1)
        for (let T = 0; T < C.length; T += 1) {
          let A = C[O],
            B = C[T];
          if (i[A][B] == null)
            for (let M = -2; M <= 2; M += 1)
              for (let R = -2; R <= 2; R += 1)
                M == -2 || M == 2 || R == -2 || R == 2 || (M == 0 && R == 0)
                  ? (i[A + M][B + R] = true)
                  : (i[A + M][B + R] = false);
        }
    },
    w = function (C) {
      let O = QRUtil.getBCHTypeNumber(r);
      for (let T = 0; T < 18; T += 1) {
        let A = !C && ((O >> T) & 1) == 1;
        i[Math.floor(T / 3)][(T % 3) + l - 8 - 3] = A;
      }
      for (let T = 0; T < 18; T += 1) {
        let A = !C && ((O >> T) & 1) == 1;
        i[(T % 3) + l - 8 - 3][Math.floor(T / 3)] = A;
      }
    },
    b = function (C, O) {
      let T = (o << 3) | O,
        A = QRUtil.getBCHTypeInfo(T);
      for (let B = 0; B < 15; B += 1) {
        let M = !C && ((A >> B) & 1) == 1;
        B < 6 ? (i[B][8] = M) : B < 8 ? (i[B + 1][8] = M) : (i[l - 15 + B][8] = M);
      }
      for (let B = 0; B < 15; B += 1) {
        let M = !C && ((A >> B) & 1) == 1;
        B < 8 ? (i[8][l - B - 1] = M) : B < 9 ? (i[8][15 - B - 1 + 1] = M) : (i[8][15 - B - 1] = M);
      }
      i[l - 8][8] = !C;
    },
    x = function (C, O) {
      let T = -1,
        A = l - 1,
        B = 7,
        M = 0,
        R = QRUtil.getMaskFunction(O);
      for (let V = l - 1; V > 0; V -= 2)
        for (V == 6 && (V -= 1); ;) {
          for (let Q = 0; Q < 2; Q += 1)
            if (i[A][V - Q] == null) {
              let K = false;
              (M < C.length && (K = ((C[M] >>> B) & 1) == 1),
                R(A, V - Q) && (K = !K),
                (i[A][V - Q] = K),
                (B -= 1),
                B == -1 && ((M += 1), (B = 7)));
            }
          if (((A += T), A < 0 || l <= A)) {
            ((A -= T), (T = -T));
            break;
          }
        }
    },
    k = function (C, O) {
      let T = 0,
        A = 0,
        B = 0,
        M = new Array(O.length),
        R = new Array(O.length);
      for (let q = 0; q < O.length; q += 1) {
        let P = O[q].dataCount,
          se = O[q].totalCount - P;
        ((A = Math.max(A, P)), (B = Math.max(B, se)), (M[q] = new Array(P)));
        for (let st = 0; st < M[q].length; st += 1) M[q][st] = 255 & C.getBuffer()[st + T];
        T += P;
        let de = QRUtil.getErrorCorrectPolynomial(se),
          Ge = qrPolynomial(M[q], de.getLength() - 1).mod(de);
        R[q] = new Array(de.getLength() - 1);
        for (let st = 0; st < R[q].length; st += 1) {
          let Ae = st + Ge.getLength() - R[q].length;
          R[q][st] = Ae >= 0 ? Ge.getAt(Ae) : 0;
        }
      }
      let V = 0;
      for (let q = 0; q < O.length; q += 1) V += O[q].totalCount;
      let Q = new Array(V),
        K = 0;
      for (let q = 0; q < A; q += 1)
        for (let P = 0; P < O.length; P += 1) q < M[P].length && ((Q[K] = M[P][q]), (K += 1));
      for (let q = 0; q < B; q += 1)
        for (let P = 0; P < O.length; P += 1) q < R[P].length && ((Q[K] = R[P][q]), (K += 1));
      return Q;
    },
    I = function (C, O, T) {
      let A = QRRSBlock.getRSBlocks(C, O),
        B = qrBitBuffer();
      for (let R = 0; R < T.length; R += 1) {
        let V = T[R];
        (B.put(V.getMode(), 4), B.put(V.getLength(), QRUtil.getLengthInBits(V.getMode(), C)), V.write(B));
      }
      let M = 0;
      for (let R = 0; R < A.length; R += 1) M += A[R].dataCount;
      if (B.getLengthInBits() > M * 8) throw "code length overflow. (" + B.getLengthInBits() + ">" + M * 8 + ")";
      for (B.getLengthInBits() + 4 <= M * 8 && B.put(0, 4); B.getLengthInBits() % 8 != 0;) B.putBit(false);
      for (; !(B.getLengthInBits() >= M * 8 || (B.put(236, 8), B.getLengthInBits() >= M * 8));) B.put(17, 8);
      return k(B, A);
    };
  ((f.addData = function (C, O) {
    O = O || "Byte";
    let T = null;
    switch (O) {
      case "Numeric":
        T = qrNumber(C);
        break;
      case "Alphanumeric":
        T = qrAlphaNum(C);
        break;
      case "Byte":
        T = qr8BitByte(C);
        break;
      case "Kanji":
        T = qrKanji(C);
        break;
      default:
        throw "mode:" + O;
    }
    (c.push(T), (u = null));
  }),
    (f.isDark = function (C, O) {
      if (C < 0 || l <= C || O < 0 || l <= O) throw C + "," + O;
      return i[C][O];
    }),
    (f.getModuleCount = function () {
      return l;
    }),
    (f.make = function () {
      if (r < 1) {
        let C = 1;
        for (; C < 40; C++) {
          let O = QRRSBlock.getRSBlocks(C, o),
            T = qrBitBuffer();
          for (let B = 0; B < c.length; B++) {
            let M = c[B];
            (T.put(M.getMode(), 4), T.put(M.getLength(), QRUtil.getLengthInBits(M.getMode(), C)), M.write(T));
          }
          let A = 0;
          for (let B = 0; B < O.length; B++) A += O[B].dataCount;
          if (T.getLengthInBits() <= A * 8) break;
        }
        r = C;
      }
      m(false, y());
    }),
    (f.createTableTag = function (C, O) {
      ((C = C || 2), (O = typeof O > "u" ? C * 4 : O));
      let T = "";
      ((T += '<table style="'),
        (T += " border-width: 0px; border-style: none;"),
        (T += " border-collapse: collapse;"),
        (T += " padding: 0px; margin: " + O + "px;"),
        (T += '">'),
        (T += "<tbody>"));
      for (let A = 0; A < f.getModuleCount(); A += 1) {
        T += "<tr>";
        for (let B = 0; B < f.getModuleCount(); B += 1)
          ((T += '<td style="'),
            (T += " border-width: 0px; border-style: none;"),
            (T += " border-collapse: collapse;"),
            (T += " padding: 0px; margin: 0px;"),
            (T += " width: " + C + "px;"),
            (T += " height: " + C + "px;"),
            (T += " background-color: "),
            (T += f.isDark(A, B) ? "#000000" : "#ffffff"),
            (T += ";"),
            (T += '"/>'));
        T += "</tr>";
      }
      return ((T += "</tbody>"), (T += "</table>"), T);
    }),
    (f.createSvgTag = function (C, O, T, A) {
      let B = {};
      (typeof arguments[0] == "object" &&
        ((B = arguments[0]), (C = B.cellSize), (O = B.margin), (T = B.alt), (A = B.title)),
        (C = C || 2),
        (O = typeof O > "u" ? C * 4 : O),
        (T =
          typeof T == "string"
            ? {
                text: T,
              }
            : T || {}),
        (T.text = T.text || null),
        (T.id = T.text ? T.id || "qrcode-description" : null),
        (A =
          typeof A == "string"
            ? {
                text: A,
              }
            : A || {}),
        (A.text = A.text || null),
        (A.id = A.text ? A.id || "qrcode-title" : null));
      let M = f.getModuleCount() * C + O * 2,
        R,
        V,
        Q,
        K,
        q = "",
        P;
      for (
        P = "l" + C + ",0 0," + C + " -" + C + ",0 0,-" + C + "z ",
          q += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',
          q += B.scalable ? "" : ' width="' + M + 'px" height="' + M + 'px"',
          q += ' viewBox="0 0 ' + M + " " + M + '" ',
          q += ' preserveAspectRatio="xMinYMin meet"',
          q += A.text || T.text ? ' role="img" aria-labelledby="' + E([A.id, T.id].join(" ").trim()) + '"' : "",
          q += ">",
          q += A.text ? '<title id="' + E(A.id) + '">' + E(A.text) + "</title>" : "",
          q += T.text ? '<description id="' + E(T.id) + '">' + E(T.text) + "</description>" : "",
          q += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',
          q += '<path d="',
          Q = 0;
        Q < f.getModuleCount();
        Q += 1
      )
        for (K = Q * C + O, R = 0; R < f.getModuleCount(); R += 1)
          f.isDark(Q, R) && ((V = R * C + O), (q += "M" + V + "," + K + P));
      return ((q += '" stroke="transparent" fill="black"/>'), (q += "</svg>"), q);
    }),
    (f.createDataURL = function (C, O) {
      ((C = C || 2), (O = typeof O > "u" ? C * 4 : O));
      let T = f.getModuleCount() * C + O * 2,
        A = O,
        B = T - O;
      return createDataURL(T, T, function (M, R) {
        if (A <= M && M < B && A <= R && R < B) {
          let V = Math.floor((M - A) / C),
            Q = Math.floor((R - A) / C);
          return f.isDark(Q, V) ? 0 : 1;
        } else return 1;
      });
    }),
    (f.createImgTag = function (C, O, T) {
      ((C = C || 2), (O = typeof O > "u" ? C * 4 : O));
      let A = f.getModuleCount() * C + O * 2,
        B = "";
      return (
        (B += "<img"),
        (B += ' src="'),
        (B += f.createDataURL(C, O)),
        (B += '"'),
        (B += ' width="'),
        (B += A),
        (B += '"'),
        (B += ' height="'),
        (B += A),
        (B += '"'),
        T && ((B += ' alt="'), (B += E(T)), (B += '"')),
        (B += "/>"),
        B
      );
    }));
  let E = function (C) {
      let O = "";
      for (let T = 0; T < C.length; T += 1) {
        let A = C.charAt(T);
        switch (A) {
          case "<":
            O += "&lt;";
            break;
          case ">":
            O += "&gt;";
            break;
          case "&":
            O += "&amp;";
            break;
          case '"':
            O += "&quot;";
            break;
          default:
            O += A;
            break;
        }
      }
      return O;
    },
    z = function (C) {
      C = typeof C > "u" ? 2 : C;
      let T = f.getModuleCount() * 1 + C * 2,
        A = C,
        B = T - C,
        M,
        R,
        V,
        Q,
        K,
        q = {
          "██": "█",
          "█ ": "▀",
          " █": "▄",
          "  ": " ",
        },
        P = {
          "██": "▀",
          "█ ": "▀",
          " █": " ",
          "  ": " ",
        },
        se = "";
      for (M = 0; M < T; M += 2) {
        for (V = Math.floor((M - A) / 1), Q = Math.floor((M + 1 - A) / 1), R = 0; R < T; R += 1)
          ((K = "█"),
            A <= R && R < B && A <= M && M < B && f.isDark(V, Math.floor((R - A) / 1)) && (K = " "),
            A <= R && R < B && A <= M + 1 && M + 1 < B && f.isDark(Q, Math.floor((R - A) / 1))
              ? (K += " ")
              : (K += "█"),
            (se += C < 1 && M + 1 >= B ? P[K] : q[K]));
        se += `
`;
      }
      return T % 2 && C > 0
        ? se.substring(0, se.length - T - 1) + Array(T + 1).join("▀")
        : se.substring(0, se.length - 1);
    };
  return (
    (f.createASCII = function (C, O) {
      if (((C = C || 1), C < 2)) return z(O);
      ((C -= 1), (O = typeof O > "u" ? C * 2 : O));
      let T = f.getModuleCount() * C + O * 2,
        A = O,
        B = T - O,
        M,
        R,
        V,
        Q,
        K = Array(C + 1).join("██"),
        q = Array(C + 1).join("  "),
        P = "",
        se = "";
      for (M = 0; M < T; M += 1) {
        for (V = Math.floor((M - A) / C), se = "", R = 0; R < T; R += 1)
          ((Q = 1),
            A <= R && R < B && A <= M && M < B && f.isDark(V, Math.floor((R - A) / C)) && (Q = 0),
            (se += Q ? K : q));
        for (V = 0; V < C; V += 1)
          P +=
            se +
            `
`;
      }
      return P.substring(0, P.length - 1);
    }),
    (f.renderTo2dContext = function (C, O) {
      O = O || 2;
      let T = f.getModuleCount();
      for (let A = 0; A < T; A++)
        for (let B = 0; B < T; B++)
          ((C.fillStyle = f.isDark(A, B) ? "black" : "white"), C.fillRect(B * O, A * O, O, O));
    }),
    f
  );
};

qrcode.stringToBytes = function (e) {
  let t = [];
  for (let a = 0; a < e.length; a += 1) {
    let n = e.charCodeAt(a);
    t.push(n & 255);
  }
  return t;
};

qrcode.createStringToBytes = function (e, t) {
  let a = (function () {
      let r = base64DecodeInputStream(e),
        o = function () {
          let u = r.read();
          if (u == -1) throw "eof";
          return u;
        },
        i = 0,
        l = {};
      for (;;) {
        let u = r.read();
        if (u == -1) break;
        let c = o(),
          f = o(),
          m = o(),
          p = String.fromCharCode((u << 8) | c),
          y = (f << 8) | m;
        ((l[p] = y), (i += 1));
      }
      if (i != t) throw i + " != " + t;
      return l;
    })(),
    n = 63;
  return function (r) {
    let o = [];
    for (let i = 0; i < r.length; i += 1) {
      let l = r.charCodeAt(i);
      if (l < 128) o.push(l);
      else {
        let u = a[r.charAt(i)];
        typeof u == "number" ? ((u & 255) == u ? o.push(u) : (o.push(u >>> 8), o.push(u & 255))) : o.push(n);
      }
    }
    return o;
  };
};

const QR_MODE = {
  MODE_NUMBER: 1,
  MODE_ALPHA_NUM: 2,
  MODE_8BIT_BYTE: 4,
  MODE_KANJI: 8,
};

const QR_LEVEL = {
  L: 1,
  M: 0,
  Q: 3,
  H: 2,
};

const QR_MASK = {
  PATTERN000: 0,
  PATTERN001: 1,
  PATTERN010: 2,
  PATTERN011: 3,
  PATTERN100: 4,
  PATTERN101: 5,
  PATTERN110: 6,
  PATTERN111: 7,
};

const QRUtil = (function () {
  let e = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170],
    ],
    t = 1335,
    a = 7973,
    n = 21522,
    r = {},
    o = function (i) {
      let l = 0;
      for (; i != 0;) ((l += 1), (i >>>= 1));
      return l;
    };
  return (
    (r.getBCHTypeInfo = function (i) {
      let l = i << 10;
      for (; o(l) - o(t) >= 0;) l ^= t << (o(l) - o(t));
      return ((i << 10) | l) ^ n;
    }),
    (r.getBCHTypeNumber = function (i) {
      let l = i << 12;
      for (; o(l) - o(a) >= 0;) l ^= a << (o(l) - o(a));
      return (i << 12) | l;
    }),
    (r.getPatternPosition = function (i) {
      return e[i - 1];
    }),
    (r.getMaskFunction = function (i) {
      switch (i) {
        case QR_MASK.PATTERN000:
          return function (l, u) {
            return (l + u) % 2 == 0;
          };
        case QR_MASK.PATTERN001:
          return function (l, u) {
            return l % 2 == 0;
          };
        case QR_MASK.PATTERN010:
          return function (l, u) {
            return u % 3 == 0;
          };
        case QR_MASK.PATTERN011:
          return function (l, u) {
            return (l + u) % 3 == 0;
          };
        case QR_MASK.PATTERN100:
          return function (l, u) {
            return (Math.floor(l / 2) + Math.floor(u / 3)) % 2 == 0;
          };
        case QR_MASK.PATTERN101:
          return function (l, u) {
            return ((l * u) % 2) + ((l * u) % 3) == 0;
          };
        case QR_MASK.PATTERN110:
          return function (l, u) {
            return (((l * u) % 2) + ((l * u) % 3)) % 2 == 0;
          };
        case QR_MASK.PATTERN111:
          return function (l, u) {
            return (((l * u) % 3) + ((l + u) % 2)) % 2 == 0;
          };
        default:
          throw "bad maskPattern:" + i;
      }
    }),
    (r.getErrorCorrectPolynomial = function (i) {
      let l = qrPolynomial([1], 0);
      for (let u = 0; u < i; u += 1) l = l.multiply(qrPolynomial([1, QRMath.gexp(u)], 0));
      return l;
    }),
    (r.getLengthInBits = function (i, l) {
      if (1 <= l && l < 10)
        switch (i) {
          case QR_MODE.MODE_NUMBER:
            return 10;
          case QR_MODE.MODE_ALPHA_NUM:
            return 9;
          case QR_MODE.MODE_8BIT_BYTE:
            return 8;
          case QR_MODE.MODE_KANJI:
            return 8;
          default:
            throw "mode:" + i;
        }
      else if (l < 27)
        switch (i) {
          case QR_MODE.MODE_NUMBER:
            return 12;
          case QR_MODE.MODE_ALPHA_NUM:
            return 11;
          case QR_MODE.MODE_8BIT_BYTE:
            return 16;
          case QR_MODE.MODE_KANJI:
            return 10;
          default:
            throw "mode:" + i;
        }
      else if (l < 41)
        switch (i) {
          case QR_MODE.MODE_NUMBER:
            return 14;
          case QR_MODE.MODE_ALPHA_NUM:
            return 13;
          case QR_MODE.MODE_8BIT_BYTE:
            return 16;
          case QR_MODE.MODE_KANJI:
            return 12;
          default:
            throw "mode:" + i;
        }
      else throw "type:" + l;
    }),
    (r.getLostPoint = function (i) {
      let l = i.getModuleCount(),
        u = 0;
      for (let m = 0; m < l; m += 1)
        for (let p = 0; p < l; p += 1) {
          let y = 0,
            S = i.isDark(m, p);
          for (let v = -1; v <= 1; v += 1)
            if (!(m + v < 0 || l <= m + v))
              for (let w = -1; w <= 1; w += 1)
                p + w < 0 || l <= p + w || (v == 0 && w == 0) || (S == i.isDark(m + v, p + w) && (y += 1));
          y > 5 && (u += 3 + y - 5);
        }
      for (let m = 0; m < l - 1; m += 1)
        for (let p = 0; p < l - 1; p += 1) {
          let y = 0;
          (i.isDark(m, p) && (y += 1),
            i.isDark(m + 1, p) && (y += 1),
            i.isDark(m, p + 1) && (y += 1),
            i.isDark(m + 1, p + 1) && (y += 1),
            (y == 0 || y == 4) && (u += 3));
        }
      for (let m = 0; m < l; m += 1)
        for (let p = 0; p < l - 6; p += 1)
          i.isDark(m, p) &&
            !i.isDark(m, p + 1) &&
            i.isDark(m, p + 2) &&
            i.isDark(m, p + 3) &&
            i.isDark(m, p + 4) &&
            !i.isDark(m, p + 5) &&
            i.isDark(m, p + 6) &&
            (u += 40);
      for (let m = 0; m < l; m += 1)
        for (let p = 0; p < l - 6; p += 1)
          i.isDark(p, m) &&
            !i.isDark(p + 1, m) &&
            i.isDark(p + 2, m) &&
            i.isDark(p + 3, m) &&
            i.isDark(p + 4, m) &&
            !i.isDark(p + 5, m) &&
            i.isDark(p + 6, m) &&
            (u += 40);
      let c = 0;
      for (let m = 0; m < l; m += 1) for (let p = 0; p < l; p += 1) i.isDark(p, m) && (c += 1);
      let f = Math.abs((100 * c) / l / l - 50) / 5;
      return ((u += f * 10), u);
    }),
    r
  );
})();

const QRMath = (function () {
  let e = new Array(256),
    t = new Array(256);
  for (let n = 0; n < 8; n += 1) e[n] = 1 << n;
  for (let n = 8; n < 256; n += 1) e[n] = e[n - 4] ^ e[n - 5] ^ e[n - 6] ^ e[n - 8];
  for (let n = 0; n < 255; n += 1) t[e[n]] = n;
  let a = {};
  return (
    (a.glog = function (n) {
      if (n < 1) throw "glog(" + n + ")";
      return t[n];
    }),
    (a.gexp = function (n) {
      for (; n < 0;) n += 255;
      for (; n >= 256;) n -= 255;
      return e[n];
    }),
    a
  );
})();

const qrPolynomial = function (e, t) {
  if (typeof e.length > "u") throw e.length + "/" + t;
  let a = (function () {
      let r = 0;
      for (; r < e.length && e[r] == 0;) r += 1;
      let o = new Array(e.length - r + t);
      for (let i = 0; i < e.length - r; i += 1) o[i] = e[i + r];
      return o;
    })(),
    n = {};
  return (
    (n.getAt = function (r) {
      return a[r];
    }),
    (n.getLength = function () {
      return a.length;
    }),
    (n.multiply = function (r) {
      let o = new Array(n.getLength() + r.getLength() - 1);
      for (let i = 0; i < n.getLength(); i += 1)
        for (let l = 0; l < r.getLength(); l += 1)
          o[i + l] ^= QRMath.gexp(QRMath.glog(n.getAt(i)) + QRMath.glog(r.getAt(l)));
      return qrPolynomial(o, 0);
    }),
    (n.mod = function (r) {
      if (n.getLength() - r.getLength() < 0) return n;
      let o = QRMath.glog(n.getAt(0)) - QRMath.glog(r.getAt(0)),
        i = new Array(n.getLength());
      for (let l = 0; l < n.getLength(); l += 1) i[l] = n.getAt(l);
      for (let l = 0; l < r.getLength(); l += 1) i[l] ^= QRMath.gexp(QRMath.glog(r.getAt(l)) + o);
      return qrPolynomial(i, 0).mod(r);
    }),
    n
  );
};

const QRRSBlock = (function () {
  let e = [
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16],
    ],
    t = function (r, o) {
      let i = {};
      return ((i.totalCount = r), (i.dataCount = o), i);
    },
    a = {},
    n = function (r, o) {
      switch (o) {
        case QR_LEVEL.L:
          return e[(r - 1) * 4 + 0];
        case QR_LEVEL.M:
          return e[(r - 1) * 4 + 1];
        case QR_LEVEL.Q:
          return e[(r - 1) * 4 + 2];
        case QR_LEVEL.H:
          return e[(r - 1) * 4 + 3];
        default:
          return;
      }
    };
  return (
    (a.getRSBlocks = function (r, o) {
      let i = n(r, o);
      if (typeof i > "u") throw "bad rs block @ typeNumber:" + r + "/errorCorrectionLevel:" + o;
      let l = i.length / 3,
        u = [];
      for (let c = 0; c < l; c += 1) {
        let f = i[c * 3 + 0],
          m = i[c * 3 + 1],
          p = i[c * 3 + 2];
        for (let y = 0; y < f; y += 1) u.push(t(m, p));
      }
      return u;
    }),
    a
  );
})();

const qrBitBuffer = function () {
  let e = [],
    t = 0,
    a = {};
  return (
    (a.getBuffer = function () {
      return e;
    }),
    (a.getAt = function (n) {
      let r = Math.floor(n / 8);
      return ((e[r] >>> (7 - (n % 8))) & 1) == 1;
    }),
    (a.put = function (n, r) {
      for (let o = 0; o < r; o += 1) a.putBit(((n >>> (r - o - 1)) & 1) == 1);
    }),
    (a.getLengthInBits = function () {
      return t;
    }),
    (a.putBit = function (n) {
      let r = Math.floor(t / 8);
      (e.length <= r && e.push(0), n && (e[r] |= 128 >>> (t % 8)), (t += 1));
    }),
    a
  );
};

const qrNumber = function (e) {
  let t = QR_MODE.MODE_NUMBER,
    a = e,
    n = {};
  ((n.getMode = function () {
    return t;
  }),
    (n.getLength = function (i) {
      return a.length;
    }),
    (n.write = function (i) {
      let l = a,
        u = 0;
      for (; u + 2 < l.length;) (i.put(r(l.substring(u, u + 3)), 10), (u += 3));
      u < l.length &&
        (l.length - u == 1
          ? i.put(r(l.substring(u, u + 1)), 4)
          : l.length - u == 2 && i.put(r(l.substring(u, u + 2)), 7));
    }));
  let r = function (i) {
      let l = 0;
      for (let u = 0; u < i.length; u += 1) l = l * 10 + o(i.charAt(u));
      return l;
    },
    o = function (i) {
      if ("0" <= i && i <= "9") return i.charCodeAt(0) - 48;
      throw "illegal char :" + i;
    };
  return n;
};

const qrAlphaNum = function (e) {
  let t = QR_MODE.MODE_ALPHA_NUM,
    a = e,
    n = {};
  ((n.getMode = function () {
    return t;
  }),
    (n.getLength = function (o) {
      return a.length;
    }),
    (n.write = function (o) {
      let i = a,
        l = 0;
      for (; l + 1 < i.length;) (o.put(r(i.charAt(l)) * 45 + r(i.charAt(l + 1)), 11), (l += 2));
      l < i.length && o.put(r(i.charAt(l)), 6);
    }));
  let r = function (o) {
    if ("0" <= o && o <= "9") return o.charCodeAt(0) - 48;
    if ("A" <= o && o <= "Z") return o.charCodeAt(0) - 65 + 10;
    switch (o) {
      case " ":
        return 36;
      case "$":
        return 37;
      case "%":
        return 38;
      case "*":
        return 39;
      case "+":
        return 40;
      case "-":
        return 41;
      case ".":
        return 42;
      case "/":
        return 43;
      case ":":
        return 44;
      default:
        throw "illegal char :" + o;
    }
  };
  return n;
};

const qr8BitByte = function (e) {
  let t = QR_MODE.MODE_8BIT_BYTE,
    a = e,
    n = qrcode.stringToBytes(e),
    r = {};
  return (
    (r.getMode = function () {
      return t;
    }),
    (r.getLength = function (o) {
      return n.length;
    }),
    (r.write = function (o) {
      for (let i = 0; i < n.length; i += 1) o.put(n[i], 8);
    }),
    r
  );
};

const qrKanji = function (e) {
  let t = QR_MODE.MODE_KANJI,
    a = e,
    n = qrcode.stringToBytes;
  (function (i, l) {
    let u = n(i);
    if (u.length != 2 || ((u[0] << 8) | u[1]) != l) throw "sjis not supported.";
  })("友", 38726);
  let r = n(e),
    o = {};
  return (
    (o.getMode = function () {
      return t;
    }),
    (o.getLength = function (i) {
      return ~~(r.length / 2);
    }),
    (o.write = function (i) {
      let l = r,
        u = 0;
      for (; u + 1 < l.length;) {
        let c = ((255 & l[u]) << 8) | (255 & l[u + 1]);
        if (33088 <= c && c <= 40956) c -= 33088;
        else if (57408 <= c && c <= 60351) c -= 49472;
        else throw "illegal char at " + (u + 1) + "/" + c;
        ((c = ((c >>> 8) & 255) * 192 + (c & 255)), i.put(c, 13), (u += 2));
      }
      if (u < l.length) throw "illegal char at " + (u + 1);
    }),
    o
  );
};

const byteArrayOutputStream = function () {
  let e = [],
    t = {};
  return (
    (t.writeByte = function (a) {
      e.push(a & 255);
    }),
    (t.writeShort = function (a) {
      (t.writeByte(a), t.writeByte(a >>> 8));
    }),
    (t.writeBytes = function (a, n, r) {
      ((n = n || 0), (r = r || a.length));
      for (let o = 0; o < r; o += 1) t.writeByte(a[o + n]);
    }),
    (t.writeString = function (a) {
      for (let n = 0; n < a.length; n += 1) t.writeByte(a.charCodeAt(n));
    }),
    (t.toByteArray = function () {
      return e;
    }),
    (t.toString = function () {
      let a = "";
      a += "[";
      for (let n = 0; n < e.length; n += 1) (n > 0 && (a += ","), (a += e[n]));
      return ((a += "]"), a);
    }),
    t
  );
};

const base64EncodeOutputStream = function () {
  let e = 0,
    t = 0,
    a = 0,
    n = "",
    r = {},
    o = function (l) {
      n += String.fromCharCode(i(l & 63));
    },
    i = function (l) {
      if (l < 0) throw "n:" + l;
      if (l < 26) return 65 + l;
      if (l < 52) return 97 + (l - 26);
      if (l < 62) return 48 + (l - 52);
      if (l == 62) return 43;
      if (l == 63) return 47;
      throw "n:" + l;
    };
  return (
    (r.writeByte = function (l) {
      for (e = (e << 8) | (l & 255), t += 8, a += 1; t >= 6;) (o(e >>> (t - 6)), (t -= 6));
    }),
    (r.flush = function () {
      if ((t > 0 && (o(e << (6 - t)), (e = 0), (t = 0)), a % 3 != 0)) {
        let l = 3 - (a % 3);
        for (let u = 0; u < l; u += 1) n += "=";
      }
    }),
    (r.toString = function () {
      return n;
    }),
    r
  );
};

const base64DecodeInputStream = function (e) {
  let t = e,
    a = 0,
    n = 0,
    r = 0,
    o = {};
  o.read = function () {
    for (; r < 8;) {
      if (a >= t.length) {
        if (r == 0) return -1;
        throw "unexpected end of file./" + r;
      }
      let u = t.charAt(a);
      if (((a += 1), u == "=")) return ((r = 0), -1);
      if (u.match(/^\s$/)) continue;
      ((n = (n << 6) | i(u.charCodeAt(0))), (r += 6));
    }
    let l = (n >>> (r - 8)) & 255;
    return ((r -= 8), l);
  };
  let i = function (l) {
    if (65 <= l && l <= 90) return l - 65;
    if (97 <= l && l <= 122) return l - 97 + 26;
    if (48 <= l && l <= 57) return l - 48 + 52;
    if (l == 43) return 62;
    if (l == 47) return 63;
    throw "c:" + l;
  };
  return o;
};

const gifImage = function (e, t) {
  let a = e,
    n = t,
    r = new Array(e * t),
    o = {};
  ((o.setPixel = function (c, f, m) {
    r[f * a + c] = m;
  }),
    (o.write = function (c) {
      (c.writeString("GIF87a"),
        c.writeShort(a),
        c.writeShort(n),
        c.writeByte(128),
        c.writeByte(0),
        c.writeByte(0),
        c.writeByte(0),
        c.writeByte(0),
        c.writeByte(0),
        c.writeByte(255),
        c.writeByte(255),
        c.writeByte(255),
        c.writeString(","),
        c.writeShort(0),
        c.writeShort(0),
        c.writeShort(a),
        c.writeShort(n),
        c.writeByte(0));
      let f = 2,
        m = l(f);
      c.writeByte(f);
      let p = 0;
      for (; m.length - p > 255;) (c.writeByte(255), c.writeBytes(m, p, 255), (p += 255));
      (c.writeByte(m.length - p), c.writeBytes(m, p, m.length - p), c.writeByte(0), c.writeString(";"));
    }));
  let i = function (c) {
      let f = c,
        m = 0,
        p = 0,
        y = {};
      return (
        (y.write = function (S, v) {
          if (S >>> v) throw "length over";
          for (; m + v >= 8;) (f.writeByte(255 & ((S << m) | p)), (v -= 8 - m), (S >>>= 8 - m), (p = 0), (m = 0));
          ((p = (S << m) | p), (m = m + v));
        }),
        (y.flush = function () {
          m > 0 && f.writeByte(p);
        }),
        y
      );
    },
    l = function (c) {
      let f = 1 << c,
        m = (1 << c) + 1,
        p = c + 1,
        y = u();
      for (let x = 0; x < f; x += 1) y.add(String.fromCharCode(x));
      (y.add(String.fromCharCode(f)), y.add(String.fromCharCode(m)));
      let S = byteArrayOutputStream(),
        v = i(S);
      v.write(f, p);
      let w = 0,
        b = String.fromCharCode(r[w]);
      for (w += 1; w < r.length;) {
        let x = String.fromCharCode(r[w]);
        ((w += 1),
          y.contains(b + x)
            ? (b = b + x)
            : (v.write(y.indexOf(b), p), y.size() < 4095 && (y.size() == 1 << p && (p += 1), y.add(b + x)), (b = x)));
      }
      return (v.write(y.indexOf(b), p), v.write(m, p), v.flush(), S.toByteArray());
    },
    u = function () {
      let c = {},
        f = 0,
        m = {};
      return (
        (m.add = function (p) {
          if (m.contains(p)) throw "dup key:" + p;
          ((c[p] = f), (f += 1));
        }),
        (m.size = function () {
          return f;
        }),
        (m.indexOf = function (p) {
          return c[p];
        }),
        (m.contains = function (p) {
          return typeof c[p] < "u";
        }),
        m
      );
    };
  return o;
};

const createDataURL = function (e, t, a) {
  let n = gifImage(e, t);
  for (let l = 0; l < t; l += 1) for (let u = 0; u < e; u += 1) n.setPixel(u, l, a(u, l));
  let r = byteArrayOutputStream();
  n.write(r);
  let o = base64EncodeOutputStream(),
    i = r.toByteArray();
  for (let l = 0; l < i.length; l += 1) o.writeByte(i[l]);
  return (o.flush(), "data:image/gif;base64," + o);
};

export const makeQr = qrcode;
