/**
 * NIMCET 2027 Command Center - Exam Rules, 6-Unit Roadmap, Mini-Lessons & Curated Links
 * Note: Zero fabricated YouTube video IDs. All links point to official/reputable root portals
 * or exact YouTube search queries; learners can paste & embed their own custom URLs.
 */
window.NIMCET_DATA = (function () {
  const EXAM_CONFIG = {
    targetDateISO: "2027-06-06T09:00:00+05:30",
    totalQuestions: 120,
    totalMarks: 1000,
    totalDurationMins: 120,
    parts: [
      {
        id: "part1",
        name: "Part I: Mathematics",
        durationMins: 70,
        subjects: ["math"],
        questions: 50,
        correctMarks: 12,
        wrongMarks: -3,
        maxMarks: 600
      },
      {
        id: "part2",
        name: "Part II: Analytical Ability & Logical Reasoning",
        durationMins: 30,
        subjects: ["reasoning"],
        questions: 40,
        correctMarks: 6,
        wrongMarks: -1.5,
        maxMarks: 240
      },
      {
        id: "part3",
        name: "Part III: Computer Awareness & General English",
        durationMins: 20,
        subjects: ["computer", "english"],
        questions: 30,
        maxMarks: 160
      }
    ],
    subjects: {
      math: {
        id: "math",
        name: "Mathematics",
        short: "Math",
        questions: 50,
        correctMarks: 12,
        wrongMarks: -3,
        maxMarks: 600,
        weightPct: 60,
        colorVar: "var(--math)",
        badgeClass: "badge-math"
      },
      reasoning: {
        id: "reasoning",
        name: "Analytical Ability & Logical Reasoning",
        short: "Reasoning",
        questions: 40,
        correctMarks: 6,
        wrongMarks: -1.5,
        maxMarks: 240,
        weightPct: 24,
        colorVar: "var(--reasoning)",
        badgeClass: "badge-reasoning"
      },
      computer: {
        id: "computer",
        name: "Computer Awareness",
        short: "Computer",
        questions: 20,
        correctMarks: 6,
        wrongMarks: -1.5,
        maxMarks: 120,
        weightPct: 12,
        colorVar: "var(--computer)",
        badgeClass: "badge-computer"
      },
      english: {
        id: "english",
        name: "General English",
        short: "English",
        questions: 10,
        correctMarks: 4,
        wrongMarks: -1,
        maxMarks: 40,
        weightPct: 4,
        colorVar: "var(--english)",
        badgeClass: "badge-english"
      }
    }
  };

  function ytSearch(query) {
    return `https://www.youtube.com/results?search_query=${encodeURIComponent("NIMCET " + query + " lecture")}`;
  }

  const UNITS = [
    {
      id: "unit-1",
      number: 1,
      title: "Foundations & Algebra",
      subtitle: "Month 1 • Build core algebraic fluency & number basics",
      color: "var(--math)",
      chestXp: 40
    },
    {
      id: "unit-2",
      number: 2,
      title: "Core Algebra & Probability",
      subtitle: "Month 2 • Counting, chance, puzzles & OS/network architecture",
      color: "var(--reasoning)",
      chestXp: 50
    },
    {
      id: "unit-3",
      number: 3,
      title: "Trigonometry, Coordinate & Calculus I",
      subtitle: "Month 3 • Geometry, limits, relations & DBMS/SQL",
      color: "var(--computer)",
      chestXp: 50
    },
    {
      id: "unit-4",
      number: 4,
      title: "Calculus II & Vectors",
      subtitle: "Month 4 • Derivatives, integrals, 3D vectors & English mastery",
      color: "var(--math)",
      chestXp: 60
    },
    {
      id: "unit-5",
      number: 5,
      title: "PYQ Sprint & Sectional Mocks",
      subtitle: "Month 5 • High-speed 70m / 30m / 20m timed execution",
      color: "var(--reasoning)",
      chestXp: 75
    },
    {
      id: "unit-6",
      number: 6,
      title: "Final Peak & Mistake Mastery",
      subtitle: "Month 6 • Rapid recall, mistake elimination & full simulations",
      color: "var(--gold)",
      chestXp: 100
    }
  ];

  // Helper to construct concise, valid node definitions
  function node(id, unitId, subject, title, xp, lesson, links, quiz) {
    return {
      id,
      unitId,
      subject,
      title,
      xp,
      lesson,
      resources: [
        { label: `YouTube: Search "${title}"`, url: ytSearch(title) },
        ...links
      ],
      quiz
    };
  }

  const NODES = [
    // ================= UNIT 1: Foundations & Algebra =================
    node(
      "u1-sets", "unit-1", "math", "Set Theory & Relations", 25,
      {
        summary: "Sets model collections of distinct objects; relations and equivalence classes link directly to functions and probability. Master inclusion-exclusion and De Morgan's laws for fast elimination in 2- and 3-set word problems.",
        traps: [
          "Confusing proper subsets (2^n - 1) with total subsets (2^n) or non-empty proper subsets (2^n - 2).",
          "Assuming a relation that is symmetric and transitive must be reflexive (it fails if an element is isolated)."
        ],
        example: "Problem: If n(A) = 25, n(B) = 30, and n(A ∪ B) = 45, find n(A ∩ B).\nSolution: n(A ∩ B) = n(A) + n(B) - n(A ∪ B) = 25 + 30 - 45 = 10.",
        formulas: [
          "n(A ∪ B) = n(A) + n(B) - n(A ∩ B)",
          "n(A ∪ B ∪ C) = Σn(A) - Σn(A ∩ B) + n(A ∩ B ∩ C)",
          "Subsets of size n set = 2^n; Equivalence relation = Reflexive + Symmetric + Transitive"
        ]
      },
      [
        { label: "Khan Academy: Sets & Probability", url: "https://www.khanacademy.org/math/statistics-probability" },
        { label: "GeeksforGeeks: Set Theory", url: "https://www.geeksforgeeks.org/set-theory/" }
      ],
      [
        {
          question: "How many non-empty proper subsets does a set with 4 elements have?",
          options: ["16", "15", "14", "12"],
          correctIndex: 2,
          explanation: "Total subsets = 2^4 = 16. Excluding the empty set and the set itself leaves 16 - 2 = 14."
        },
        {
          question: "Which law states (A ∪ B)' = A' ∩ B'?",
          options: ["Distributive Law", "De Morgan's Law", "Idempotent Law", "Absorption Law"],
          correctIndex: 1,
          explanation: "De Morgan's laws distribute complementation by swapping union and intersection."
        },
        {
          question: "If n(U)=60, n(A)=35, n(B)=28, and n(A ∩ B)=12, how many elements are in neither A nor B?",
          options: ["9", "11", "15", "51"],
          correctIndex: 0,
          explanation: "n(A ∪ B) = 35 + 28 - 12 = 51. Neither = 60 - 51 = 9."
        }
      ]
    ),
    node(
      "u1-quad", "unit-1", "math", "Quadratic Equations", 25,
      {
        summary: "Quadratic equations appear directly and disguised inside trigonometric, logarithmic, and exponential equations. Focus on Vieta's formulas (sum/product of roots), discriminant conditions, and location of roots on the number line.",
        traps: [
          "Forgetting to check domain restrictions (like log arguments > 0) after solving disguised quadratics.",
          "Assuming a + b + c = 0 gives roots 1 and c/a without checking whether a ≠ 0."
        ],
        example: "Problem: If α, β are roots of x^2 - 5x + 6 = 0, find α^2 + β^2.\nSolution: α + β = 5, αβ = 6. α^2 + β^2 = (α + β)^2 - 2αβ = 25 - 12 = 13.",
        formulas: [
          "D = b^2 - 4ac; α + β = -b/a; αβ = c/a",
          "|α - β| = √D / |a|",
          "Common root of a1x^2+b1x+c1=0 & a2x^2+b2x+c2=0: (b1c2-b2c1)(a1b2-a2b1) = (c1a2-c2a1)^2"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Algebra", url: "https://tutorial.math.lamar.edu/Classes/Alg/Alg.aspx" },
        { label: "Khan Academy: Quadratics", url: "https://www.khanacademy.org/math/algebra" }
      ],
      [
        {
          question: "For what value of k does x^2 + kx + 9 = 0 have real and equal roots?",
          options: ["3 only", "±6", "±3", "9"],
          correctIndex: 1,
          explanation: "Discriminant D = k^2 - 4(1)(9) = 0 => k^2 = 36 => k = ±6."
        },
        {
          question: "If one root of 2x^2 + bx + 6 = 0 is 3, what is the other root?",
          options: ["1", "2", "3", "6"],
          correctIndex: 0,
          explanation: "Product of roots = c/a = 6/2 = 3. If one root is 3, the other is 3/3 = 1."
        },
        {
          question: "What is the minimum value of f(x) = x^2 - 4x + 7 for real x?",
          options: ["7", "4", "3", "2"],
          correctIndex: 2,
          explanation: "f(x) = (x - 2)^2 + 3, whose minimum is 3 at x = 2."
        }
      ]
    ),
    node(
      "u1-seq", "unit-1", "math", "Sequences & Series", 25,
      {
        summary: "Arithmetic (AP), Geometric (GP), Harmonic (HP), and Arithmetico-Geometric Progressions (AGP) are high-frequency scoring topics. Memorize AM ≥ GM ≥ HM and telescoping sum decompositions.",
        traps: [
          "Applying S_∞ = a / (1 - r) when |r| ≥ 1.",
          "Applying AM ≥ GM when terms can be negative (AM ≥ GM requires positive real numbers)."
        ],
        example: "Problem: Find the sum 1 + 1/2 + 1/4 + 1/8 + ... ∞.\nSolution: Infinite GP with a = 1, r = 1/2 (|r| < 1). S_∞ = 1 / (1 - 1/2) = 2.",
        formulas: [
          "AP: T_n = a + (n-1)d; S_n = (n/2)[2a + (n-1)d]",
          "GP: T_n = a r^(n-1); S_∞ = a / (1 - r) for |r| < 1",
          "Σk = n(n+1)/2; Σk^2 = n(n+1)(2n+1)/6; Σk^3 = [n(n+1)/2]^2"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Series", url: "https://tutorial.math.lamar.edu/Classes/CalcII/SeriesIntro.aspx" }
      ],
      [
        {
          question: "If AM and GM of two positive numbers are 10 and 8 respectively, what is their HM?",
          options: ["6.4", "8.0", "9.0", "6.0"],
          correctIndex: 0,
          explanation: "G^2 = A * H => 64 = 10 * H => H = 6.4."
        },
        {
          question: "What is the sum of the first 10 odd natural numbers?",
          options: ["90", "100", "110", "121"],
          correctIndex: 1,
          explanation: "Sum of first n odd natural numbers is n^2 = 10^2 = 100."
        },
        {
          question: "Which term of the AP 3, 7, 11, ... is 79?",
          options: ["19th", "20th", "21st", "22nd"],
          correctIndex: 1,
          explanation: "3 + (n - 1)*4 = 79 => 4(n - 1) = 76 => n - 1 = 19 => n = 20."
        }
      ]
    ),
    node(
      "u1-mat", "unit-1", "math", "Matrices & Determinants", 30,
      {
        summary: "Determinant properties, adjoint identities, inverse conditions, and consistency of linear systems (AX = B) routinely deliver 3–4 questions in NIMCET. Use row/column operations or test small symmetric values to save time.",
        traps: [
          "Writing det(kA) = k·det(A) instead of k^n·det(A) for an n × n matrix.",
          "Forgetting that (AB)^-1 = B^-1 A^-1 reverses the multiplication order."
        ],
        example: "Problem: If A is a 3×3 matrix with |A| = 4, find |adj(A)|.\nSolution: |adj(A)| = |A|^(n-1) = 4^(3-1) = 16.",
        formulas: [
          "|kA| = k^n |A| (for n×n matrix A)",
          "|adj(A)| = |A|^(n-1); A·adj(A) = |A|I",
          "Skew-symmetric determinant of odd order is always 0"
        ]
      },
      [
        { label: "Khan Academy: Matrices", url: "https://www.khanacademy.org/math/linear-algebra/matrix-transformations" }
      ],
      [
        {
          question: "If A is a 3×3 matrix and |A| = 5, what is |2A|?",
          options: ["10", "25", "40", "20"],
          correctIndex: 2,
          explanation: "|kA| = k^n |A| = 2^3 * 5 = 8 * 5 = 40."
        },
        {
          question: "The determinant of any skew-symmetric matrix of order 3 is:",
          options: ["1", "-1", "0", "Undefined"],
          correctIndex: 2,
          explanation: "Since A^T = -A, |A| = |A^T| = |-A| = (-1)^3 |A| = -|A| => 2|A| = 0 => |A| = 0."
        },
        {
          question: "A square matrix A is singular if:",
          options: ["|A| = 1", "|A| = 0", "A^T = A", "A^2 = I"],
          correctIndex: 1,
          explanation: "A singular matrix has zero determinant and therefore has no inverse."
        }
      ]
    ),
    node(
      "u1-series", "unit-1", "reasoning", "Number & Letter Series", 20,
      {
        summary: "Part II speed depends on pattern recognition: first check constant/second-order differences, then products/ratios, squares/cubes ± k, and alternating interleaved sub-series.",
        traps: [
          "Assuming a single rule without checking whether odd and even positions form two separate series.",
          "Spending over 60 seconds on one series—mark it for review and move on."
        ],
        example: "Problem: 3, 8, 15, 24, 35, ?\nSolution: Differences are +5, +7, +9, +11, so next is +13 -> 48 (also n^2 - 1 for n = 2..7).",
        formulas: [
          "Check order: (1) Differences -> (2) 2nd-level differences -> (3) Squares/Cubes -> (4) Alternating",
          "EJOTY positions: E=5, J=10, O=15, T=20, Y=25"
        ]
      },
      [
        { label: "IndiaBIX: Number Series", url: "https://www.indiabix.com/logical-reasoning/number-series/" }
      ],
      [
        {
          question: "Find the missing term: 4, 9, 19, 39, 79, ?",
          options: ["149", "159", "169", "139"],
          correctIndex: 1,
          explanation: "Pattern is ×2 + 1: 79 × 2 + 1 = 159."
        },
        {
          question: "What comes next: AZ, CX, FU, JQ, ?",
          options: ["OL", "OM", "PL", "NM"],
          correctIndex: 0,
          explanation: "First letters +2,+3,+4,+5 (A->C->F->J->O); second letters are reverse pairs (O opposite is L) => OL."
        },
        {
          question: "Find the odd number out: 8, 27, 64, 100, 125",
          options: ["27", "64", "100", "125"],
          correctIndex: 2,
          explanation: "8=2^3, 27=3^3, 64=4^3, 125=5^3, while 100=10^2 is not a perfect cube."
        }
      ]
    ),
    node(
      "u1-datarep", "unit-1", "computer", "Binary & Data Representation", 25,
      {
        summary: "Number system conversions (Binary, Octal, Decimal, Hex), 1's/2's complement signed arithmetic, IEEE-754 basics, and Boolean algebra / K-map simplification form the backbone of Computer Awareness.",
        traps: [
          "Forgetting the extra negative value in n-bit 2's complement: range is -2^(n-1) to +2^(n-1) - 1.",
          "Applying De Morgan on Boolean gates incorrectly: (A·B)' = A' + B', not A'·B'."
        ],
        example: "Problem: Convert (101101)₂ to Hexadecimal.\nSolution: Pad left to 4-bit groups: 0010 1101 -> 2 and 13 (D) -> (2D)₁₆.",
        formulas: [
          "4 bits = 1 Hex digit; 3 bits = 1 Octal digit",
          "n-bit 2's complement range: -2^(n-1) to 2^(n-1) - 1",
          "A + A'B = A + B (Absorption / Consensus)"
        ]
      },
      [
        { label: "GeeksforGeeks: Number System", url: "https://www.geeksforgeeks.org/number-system-and-base-conversions/" }
      ],
      [
        {
          question: "What is the 2's complement of 8-bit binary 00001010 (decimal 10)?",
          options: ["11110101", "11110110", "11110100", "10001010"],
          correctIndex: 1,
          explanation: "1's complement is 11110101; adding 1 gives 11110110."
        },
        {
          question: "Which logic gate is called a universal gate?",
          options: ["XOR", "AND", "NAND", "OR"],
          correctIndex: 2,
          explanation: "NAND and NOR are universal gates because any Boolean function can be built solely from them."
        },
        {
          question: "Convert (75)₁₀ to binary:",
          options: ["1001011", "1001101", "1010011", "1001001"],
          correctIndex: 0,
          explanation: "64 + 8 + 2 + 1 = 75 => 1001011₂."
        }
      ]
    ),

    // ================= UNIT 2: Core Algebra & Probability =================
    node(
      "u2-pnc", "unit-2", "math", "Permutations & Combinations", 30,
      {
        summary: "Separate selection (nCr) from arrangement (nPr). Master gap method, string/tie method, circular permutations, and stars-and-bars (identical object distribution).",
        traps: [
          "Dividing by r! twice or forgetting to divide by repeated letter factorials.",
          "Using (n - 1)! for garlands/necklaces instead of (n - 1)! / 2."
        ],
        example: "Problem: Number of non-negative integer solutions to x + y + z = 7.\nSolution: Stars & bars = C(7 + 3 - 1, 3 - 1) = C(9, 2) = 36.",
        formulas: [
          "Circular arrangements: (n - 1)! (distinct clockwise/anticlockwise)",
          "Non-negative integer solutions to x₁+...+x_r = n: C(n + r - 1, r - 1)",
          "Derangements D_n = n! [1 - 1/1! + 1/2! - ... + (-1)^n / n!]"
        ]
      },
      [
        { label: "Khan Academy: Counting & P&C", url: "https://www.khanacademy.org/math/precalculus/x9e81a4f98389efdf:prob-comb" }
      ],
      [
        {
          question: "In how many ways can 5 people sit around a circular table?",
          options: ["120", "60", "24", "12"],
          correctIndex: 2,
          explanation: "(5 - 1)! = 4! = 24."
        },
        {
          question: "How many distinct permutations can be made from the letters of 'APPLE'?",
          options: ["120", "60", "24", "30"],
          correctIndex: 1,
          explanation: "5! / 2! = 120 / 2 = 60 because P appears twice."
        },
        {
          question: "If nC8 = nC2, find nC2:",
          options: ["45", "10", "90", "36"],
          correctIndex: 0,
          explanation: "n = 8 + 2 = 10. Therefore 10C2 = (10 × 9)/2 = 45."
        }
      ]
    ),
    node(
      "u2-binom", "unit-2", "math", "Binomial Theorem", 25,
      {
        summary: "General term T_(r+1) solves independent-of-x terms, coefficient extraction, and remainder problems. Know the binomial coefficient sum identities inside out.",
        traps: [
          "Writing T_r instead of T_(r+1) = nCr a^(n-r) b^r.",
          "Forgetting signs when the second term inside (a - bx)^n is negative."
        ],
        example: "Problem: Find the term independent of x in (x + 1/x)^6.\nSolution: T_(r+1) = 6Cr x^(6-2r). Set 6 - 2r = 0 => r = 3. Term = 6C3 = 20.",
        formulas: [
          "T_(r+1) = nCr · a^(n-r) · b^r",
          "C0 + C1 + ... + Cn = 2^n; C0 + C2 + ... = C1 + C3 + ... = 2^(n-1)",
          "Sum of coefficients of (ax + by)^n: substitute x = 1, y = 1"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Binomial Series", url: "https://tutorial.math.lamar.edu/Classes/CalcII/BinomialSeries.aspx" }
      ],
      [
        {
          question: "What is the number of terms in the expansion of (x + 2y)^10?",
          options: ["10", "11", "12", "9"],
          correctIndex: 1,
          explanation: "For index n, the expansion has n + 1 = 11 terms."
        },
        {
          question: "What is the sum of coefficients in (3x - 2y)^5?",
          options: ["1", "32", "243", "0"],
          correctIndex: 0,
          explanation: "Set x = 1, y = 1: (3 - 2)^5 = 1^5 = 1."
        },
        {
          question: "Find the middle term coefficient in (x + 1)^4:",
          options: ["4", "6", "8", "12"],
          correctIndex: 1,
          explanation: "n=4 -> middle term is T_3 = 4C2 = 6."
        }
      ]
    ),
    node(
      "u2-complex", "unit-2", "math", "Complex Numbers", 25,
      {
        summary: "Treat complex numbers both algebraically (a + ib) and geometrically (Argand plane). Cube roots of unity (1, ω, ω^2) and Euler's form r·e^(iθ) turn tedious algebra into 15-second solves.",
        traps: [
          "Taking √(-4) × √(-9) = √36 = +6 instead of (2i)(3i) = -6.",
          "Using atan(y/x) without adjusting for quadrant in the principal argument (-π, π]."
        ],
        example: "Problem: Evaluate (1 + ω - ω^2)^3 where ω is a non-real cube root of unity.\nSolution: 1 + ω = -ω^2, so (-ω^2 - ω^2)^3 = (-2ω^2)^3 = -8ω^6 = -8.",
        formulas: [
          "1 + ω + ω^2 = 0; ω^3 = 1",
          "|z1 z2| = |z1||z2|; z·z̄ = |z|^2",
          "(cosθ + i sinθ)^n = cos(nθ) + i sin(nθ) (De Moivre)"
        ]
      },
      [
        { label: "Khan Academy: Complex Numbers", url: "https://www.khanacademy.org/math/precalculus/x9e81a4f98389efdf:complex" }
      ],
      [
        {
          question: "What is the value of i^2027?",
          options: ["1", "-1", "i", "-i"],
          correctIndex: 3,
          explanation: "2027 mod 4 = 3 (since 2024 is divisible by 4). i^3 = -i."
        },
        {
          question: "What is the modulus of (3 + 4i) / (1 - i)?",
          options: ["5", "5/√2", "5√2", "7/2"],
          correctIndex: 1,
          explanation: "|3 + 4i| / |1 - i| = 5 / √2."
        },
        {
          question: "What is 1 + ω^10 + ω^20 where ω is a non-real cube root of unity?",
          options: ["0", "1", "3", "-1"],
          correctIndex: 0,
          explanation: "ω^10 = ω, ω^20 = ω^2, and 1 + ω + ω^2 = 0."
        }
      ]
    ),
    node(
      "u2-prob", "unit-2", "math", "Probability", 30,
      {
        summary: "Conditional probability, independent events, total probability theorem, and Bayes' theorem are staples of NIMCET Part I. Always map sample space clearly before dividing.",
        traps: [
          "Confusing mutually exclusive events (A ∩ B = ∅) with independent events (P(A ∩ B) = P(A)P(B)).",
          "Forgetting P(at least one) = 1 - P(none)."
        ],
        example: "Problem: A and B solve a problem independently with probabilities 1/2 and 1/3. Find P(problem is solved).\nSolution: 1 - P(neither) = 1 - (1/2)(2/3) = 1 - 1/3 = 2/3.",
        formulas: [
          "P(A | B) = P(A ∩ B) / P(B)",
          "Bayes: P(E_i | A) = P(E_i)P(A | E_i) / Σ P(E_k)P(A | E_k)",
          "Binomial Dist: Mean = np, Variance = npq"
        ]
      },
      [
        { label: "Khan Academy: Probability", url: "https://www.khanacademy.org/math/statistics-probability/probability-library" }
      ],
      [
        {
          question: "If P(A) = 0.4, P(B) = 0.5 and A, B are independent, find P(A ∪ B):",
          options: ["0.9", "0.7", "0.2", "0.8"],
          correctIndex: 1,
          explanation: "P(A ∩ B) = 0.4 × 0.5 = 0.2. P(A ∪ B) = 0.4 + 0.5 - 0.2 = 0.7."
        },
        {
          question: "A fair coin is tossed 3 times. Probability of getting at least 1 head is:",
          options: ["1/8", "3/8", "7/8", "1/2"],
          correctIndex: 2,
          explanation: "1 - P(all tails) = 1 - (1/2)^3 = 7/8."
        },
        {
          question: "If A and B are mutually exclusive with P(A)=0.3, P(B)=0.4, then P(A ∩ B) is:",
          options: ["0.12", "0.7", "0", "0.1"],
          correctIndex: 2,
          explanation: "Mutually exclusive events cannot occur together, so P(A ∩ B) = 0."
        }
      ]
    ),
    node(
      "u2-stats", "unit-2", "math", "Statistics", 20,
      {
        summary: "Quick marks! Focus on Mean, Median, Mode empirical relation, Variance/Standard Deviation transformations under linear scaling y = ax + b, and combined mean/variance.",
        traps: [
          "Adding a constant c to all values changes the Mean, but Variance and Standard Deviation remain unchanged.",
          "Multiplying all values by k scales Standard Deviation by |k|, and Variance by k^2."
        ],
        example: "Problem: Variance of 5 observations is 4. If each observation is multiplied by 3, find the new variance.\nSolution: New Variance = 3^2 × 4 = 36.",
        formulas: [
          "Mode ≈ 3·Median - 2·Mean",
          "Var(X) = E(X^2) - [E(X)]^2",
          "Var(aX + b) = a^2 · Var(X); SD(aX + b) = |a| · SD(X)"
        ]
      },
      [
        { label: "Khan Academy: Summarizing Data", url: "https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data" }
      ],
      [
        {
          question: "If the standard deviation of a dataset is 5 and 10 is added to every item, the new SD is:",
          options: ["15", "5", "50", "10"],
          correctIndex: 1,
          explanation: "Shifting origin (adding/subtracting a constant) does not affect standard deviation."
        },
        {
          question: "Using the empirical formula, if Mean = 20 and Median = 22, what is the Mode?",
          options: ["26", "24", "18", "21"],
          correctIndex: 0,
          explanation: "Mode = 3(22) - 2(20) = 66 - 40 = 26."
        },
        {
          question: "What is the variance of the first 5 natural numbers (1, 2, 3, 4, 5)?",
          options: ["1", "2", "2.5", "3"],
          correctIndex: 1,
          explanation: "Mean = 3. Squared deviations: 4+1+0+1+4 = 10. Variance = 10 / 5 = 2."
        }
      ]
    ),
    node(
      "u2-seating", "unit-2", "reasoning", "Seating Arrangement & Puzzles", 25,
      {
        summary: "Linear, circular (facing center vs outward), and tabular puzzles carry clusters of 3–5 questions in Part II. Always anchor the clue with the most constraints first, then branch cleanly.",
        traps: [
          "Reversing left/right when people face outward from a circle (facing outward flips clockwise vs counter-clockwise).",
          "Mixing up 'who' (immediate preceding noun) vs 'and' (first subject of sentence)."
        ],
        example: "Rule of thumb: Facing center -> Left = Clockwise, Right = Counter-clockwise. Facing outside -> Left = Counter-clockwise, Right = Clockwise.",
        formulas: [
          "In a row of N, Rank_left + Rank_right = N + 1",
          "Always fix 'opposite' or '2nd to the right' clues before 'neighbor' clues"
        ]
      },
      [
        { label: "IndiaBIX: Seating Arrangement", url: "https://www.indiabix.com/logical-reasoning/seating-arrangement/" }
      ],
      [
        {
          question: "In a row of 40 students, Ravi is 15th from the left. What is his rank from the right?",
          options: ["25th", "26th", "24th", "27th"],
          correctIndex: 1,
          explanation: "40 - 15 + 1 = 26th from the right."
        },
        {
          question: "Six friends sit around a circle facing the center. Who sits to the immediate right of a person?",
          options: ["Clockwise neighbor", "Counter-clockwise neighbor", "Opposite person", "Cannot be determined"],
          correctIndex: 1,
          explanation: "When facing the center, your right hand points counter-clockwise."
        },
        {
          question: "A is taller than B, C is shorter than B, D is taller than A. Who is tallest?",
          options: ["A", "B", "C", "D"],
          correctIndex: 3,
          explanation: "Order: D > A > B > C, so D is tallest."
        }
      ]
    ),
    node(
      "u2-osnet", "unit-2", "computer", "Operating Systems & Networks", 25,
      {
        summary: "OS concepts (CPU scheduling FCFS/SJF/RR, Deadlocks Coffman conditions, Paging/Virtual Memory) and Networking (7 OSI layers, TCP vs UDP, IPv4 classes & ports) appear consistently in Part III.",
        traps: [
          "Confusing OSI Transport Layer (Layer 4 - TCP/UDP) with Network Layer (Layer 3 - IP/Routers).",
          "Forgetting all 4 deadlock necessary conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait."
        ],
        example: "Problem: Calculate average waiting time for P1(6), P2(2), P3(4) arriving at t=0 under non-preemptive SJF.\nSolution: Order P2(0..2), P3(2..6), P1(6..12). Wait times: P2=0, P3=2, P1=6 -> Avg = 8/3 = 2.67.",
        formulas: [
          "OSI 7 Layers (Bottom->Top): Physical, Data Link, Network, Transport, Session, Presentation, Application",
          "Turnaround Time = Completion - Arrival; Waiting Time = Turnaround - Burst",
          "Default Ports: HTTP=80, HTTPS=443, FTP=20/21, SSH=22, DNS=53"
        ]
      },
      [
        { label: "GeeksforGeeks: Operating Systems", url: "https://www.geeksforgeeks.org/operating-systems/" },
        { label: "GeeksforGeeks: Computer Networks", url: "https://www.geeksforgeeks.org/computer-network-tutorials/" }
      ],
      [
        {
          question: "Which OSI layer is responsible for end-to-end reliable delivery (TCP)?",
          options: ["Network Layer", "Data Link Layer", "Transport Layer", "Session Layer"],
          correctIndex: 2,
          explanation: "TCP and UDP operate at Layer 4 (Transport Layer)."
        },
        {
          question: "Which condition is NOT one of Coffman's 4 deadlock conditions?",
          options: ["Mutual Exclusion", "Circular Wait", "Preemption", "Hold and Wait"],
          correctIndex: 2,
          explanation: "The 4th condition is NO Preemption (resources cannot be forcibly taken away)."
        },
        {
          question: "Thrashing in an operating system occurs due to:",
          options: ["Excessive paging / page faults", "CPU overheating", "Infinite loop in BIOS", "Deadlock in printer spooler"],
          correctIndex: 0,
          explanation: "Thrashing happens when the system spends more time swapping pages than executing instructions."
        }
      ]
    ),

    // ================= UNIT 3: Trigonometry, Coordinate & Calculus I =================
    node(
      "u3-trig", "unit-3", "math", "Trigonometry & Equations", 30,
      {
        summary: "Multiple-angle formulas, transformation sums-to-products, general solutions, heights & distances, and inverse trig principal domains form one of the highest-leverage chapters in Part I.",
        traps: [
          "Ignoring principal range of inverse functions: sin^-1(x) ∈ [-π/2, π/2], cos^-1(x) ∈ [0, π].",
          "Losing roots when dividing both sides of a trig equation by sin(x) or cos(x) without checking = 0."
        ],
        example: "Problem: Find the general solution of sin(x) = 1/2.\nSolution: sin(x) = sin(π/6) => x = nπ + (-1)^n (π/6), n ∈ Z.",
        formulas: [
          "sin(2x) = 2sinx·cosx = 2tanx / (1 + tan^2 x)",
          "cos(2x) = cos^2 x - sin^2 x = 2cos^2 x - 1 = 1 - 2sin^2 x",
          "sin^-1(x) + cos^-1(x) = π/2 for x ∈ [-1, 1]"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Trig Review", url: "https://tutorial.math.lamar.edu/Extras/AlgebraTrigReview/AlgebraTrigIntro.aspx" }
      ],
      [
        {
          question: "What is the value of cos^-1(cos(7π/6))?",
          options: ["7π/6", "5π/6", "π/6", "-π/6"],
          correctIndex: 1,
          explanation: "cos^-1 range is [0, π]. cos(7π/6) = cos(2π - 5π/6) = cos(5π/6), so answer is 5π/6."
        },
        {
          question: "What is the maximum value of 3 sin(x) + 4 cos(x)?",
          options: ["7", "5", "4", "25"],
          correctIndex: 1,
          explanation: "Range of a·sinx + b·cosx is [-√(a^2+b^2), √(a^2+b^2)] => max = √(9+16) = 5."
        },
        {
          question: "If tanA = 1/2 and tanB = 1/3, then A + B equals:",
          options: ["π/6", "π/4", "π/3", "π/2"],
          correctIndex: 1,
          explanation: "tan(A+B) = (1/2 + 1/3) / (1 - 1/6) = (5/6)/(5/6) = 1 => A + B = π/4."
        }
      ]
    ),
    node(
      "u3-lines", "unit-3", "math", "Straight Lines", 25,
      {
        summary: "Slope, angle between lines, perpendicular distance from a point, distance between parallel lines, and family of lines L₁ + λL₂ = 0 enable rapid coordinate solving.",
        traps: [
          "Computing distance between ax+by+c1=0 and ax+by+c2=0 before equalizing coefficients a and b.",
          "Assuming m1·m2 = -1 covers vertical lines (where slope is undefined)."
        ],
        example: "Problem: Distance between 3x + 4y - 5 = 0 and 6x + 8y + 15 = 0.\nSolution: Normalize 2nd line by /2: 3x + 4y + 7.5 = 0. Distance = |7.5 - (-5)| / √(3^2+4^2) = 12.5 / 5 = 2.5.",
        formulas: [
          "Distance from (x₁, y₁) to ax+by+c=0: |ax₁ + by₁ + c| / √(a^2 + b^2)",
          "Angle θ: tanθ = |(m₁ - m₂) / (1 + m₁m₂)|",
          "Area of triangle with vertices (x₁,y₁), (x₂,y₂), (x₃,y₃) via 3×3 determinant"
        ]
      },
      [
        { label: "Khan Academy: Analytic Geometry", url: "https://www.khanacademy.org/math/geometry/hs-geo-analytic-geometry" }
      ],
      [
        {
          question: "Find the distance of point (3, -5) from line 3x - 4y - 26 = 0:",
          options: ["3/5", "1/5", "7/5", "2"],
          correctIndex: 0,
          explanation: "|3(3) - 4(-5) - 26| / √(9+16) = |9 + 20 - 26| / 5 = 3/5."
        },
        {
          question: "What is the slope of a line perpendicular to 2x + 3y = 7?",
          options: ["-2/3", "2/3", "3/2", "-3/2"],
          correctIndex: 2,
          explanation: "Slope of given line is -2/3. Perpendicular slope = -1 / (-2/3) = 3/2."
        },
        {
          question: "The lines x = 2 and y = -5 intersect at angle:",
          options: ["0°", "45°", "60°", "90°"],
          correctIndex: 3,
          explanation: "x = 2 is vertical and y = -5 is horizontal; they are perpendicular (90°)."
        }
      ]
    ),
    node(
      "u3-conics", "unit-3", "math", "Circles & Conic Sections", 30,
      {
        summary: "Circles, Parabola, Ellipse, and Hyperbola test standard tangent conditions (y = mx + c), eccentricity formulas, focal chords, and length of latus rectum.",
        traps: [
          "Reading center of x^2 + y^2 + 2gx + 2fy + c = 0 as (g, f) instead of (-g, -f).",
          "Mixing up eccentricity: e < 1 (Ellipse), e = 1 (Parabola), e > 1 (Hyperbola)."
        ],
        example: "Problem: Find center and radius of x^2 + y^2 - 6x + 4y - 12 = 0.\nSolution: g = -3, f = 2, c = -12. Center = (3, -2). Radius = √(9 + 4 - (-12)) = √25 = 5.",
        formulas: [
          "Circle radius: r = √(g^2 + f^2 - c)",
          "Parabola y^2 = 4ax: Focus (a,0), Latus Rectum = 4a, Tangent y = mx + a/m",
          "Ellipse x^2/a^2 + y^2/b^2 = 1 (a>b): b^2 = a^2(1 - e^2), LR = 2b^2 / a"
        ]
      },
      [
        { label: "Khan Academy: Conic Sections", url: "https://www.khanacademy.org/math/precalculus/x9e81a4f98389efdf:conics" }
      ],
      [
        {
          question: "What is the eccentricity of a rectangular hyperbola?",
          options: ["1", "√2", "2", "1/√2"],
          correctIndex: 1,
          explanation: "For a rectangular hyperbola, a = b => e = √(1 + b^2/a^2) = √2."
        },
        {
          question: "Find the length of latus rectum of parabola y^2 = 12x:",
          options: ["3", "6", "12", "24"],
          correctIndex: 2,
          explanation: "4a = 12, and latus rectum length is 4a = 12."
        },
        {
          question: "Find the radius of circle x^2 + y^2 - 4x - 6y - 3 = 0:",
          options: ["4", "3", "5", "16"],
          correctIndex: 0,
          explanation: "r = √((-2)^2 + (-3)^2 - (-3)) = √(4 + 9 + 3) = √16 = 4."
        }
      ]
    ),
    node(
      "u3-limits", "unit-3", "math", "Limits & Continuity", 30,
      {
        summary: "Indeterminate forms (0/0, ∞/∞, 1^∞) show up every year. Combine standard Taylor expansions (sinx, cosx, e^x, ln(1+x)) with L'Hopital's rule and the 1^∞ shortcut e^(lim g(x)[f(x)-1]).",
        traps: [
          "Applying L'Hopital's rule when the limit is NOT in 0/0 or ∞/∞ form.",
          "Assuming |x| is differentiable at x = 0 (it is continuous everywhere, NOT differentiable at 0)."
        ],
        example: "Problem: Evaluate lim(x->0) (1 + 3x)^(2/x).\nSolution: Form 1^∞ => e^[lim(x->0) (2/x)·(3x)] = e^6.",
        formulas: [
          "lim(x->0) sin(kx)/x = k; lim(x->0) (1 - cos(kx))/x^2 = k^2 / 2",
          "lim(x->0) (e^x - 1)/x = 1; lim(x->0) (a^x - 1)/x = ln(a)",
          "1^∞ form: lim f(x)^g(x) = exp(lim g(x)[f(x) - 1])"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Calculus I Limits", url: "https://tutorial.math.lamar.edu/Classes/CalcI/LimitsIntro.aspx" }
      ],
      [
        {
          question: "Evaluate lim(x -> 0) (1 - cos 2x) / x^2:",
          options: ["0", "1", "2", "4"],
          correctIndex: 2,
          explanation: "1 - cos 2x = 2 sin^2 x. 2 (sinx/x)^2 -> 2(1) = 2."
        },
        {
          question: "Evaluate lim(x -> ∞) (1 + 4/x)^x:",
          options: ["1", "e", "e^4", "∞"],
          correctIndex: 2,
          explanation: "1^∞ form: exp(lim x * 4/x) = e^4."
        },
        {
          question: "Which function is continuous at x = 0 but NOT differentiable at x = 0?",
          options: ["x^2", "sin x", "|x|", "e^x"],
          correctIndex: 2,
          explanation: "|x| has a sharp corner at x = 0 (LHD = -1, RHD = +1)."
        }
      ]
    ),
    node(
      "u3-coding", "unit-3", "reasoning", "Coding-Decoding & Blood Relations", 20,
      {
        summary: "Use letter-shift offsets, opposite pairs (A↔Z, B↔Y...), and clean tree diagrams for Blood Relations ('+' male, '-' female, horizontal '=' spouse, vertical lines for generations).",
        traps: [
          "Assuming gender from a name (e.g. 'Kiran' or 'A' without explicit sibling/parent/spouse clue).",
          "In 'Pointing to a photo, X said...', always work backwards from 'my' (the speaker)."
        ],
        example: "Trick: Opposite letter sum is always 27 (A=1 + Z=26 = 27; G=7 + T=20 = 27).",
        formulas: [
          "Opposite position = 27 - Position",
          "Tree notation: Square=Male, Circle=Female, '='=Married, '|' =Child"
        ]
      },
      [
        { label: "IndiaBIX: Blood Relations", url: "https://www.indiabix.com/logical-reasoning/blood-relation-test/" }
      ],
      [
        {
          question: "Pointing to a boy, Meera said, 'He is the only son of my grandfather's only son.' How is the boy related to Meera?",
          options: ["Cousin", "Brother", "Uncle", "Father"],
          correctIndex: 1,
          explanation: "Grandfather's only son = Meera's father. His only son = Meera's brother."
        },
        {
          question: "If 'MIND' is coded as 'KGLB', how is 'WORK' coded?",
          options: ["UMPI", "UNPI", "UMQJ", "TNPI"],
          correctIndex: 0,
          explanation: "Each letter shifts by -2: W->U, O->M, R->P, K->I => UMPI."
        },
        {
          question: "If A is B's sister, C is B's mother, D is C's father, how is A related to D?",
          options: ["Daughter", "Granddaughter", "Sister", "Niece"],
          correctIndex: 1,
          explanation: "C is A's mother and D is C's father, so A is D's granddaughter."
        }
      ]
    ),
    node(
      "u3-dbms", "unit-3", "computer", "DBMS, Relational Model & SQL", 30,
      {
        summary: "Keys (Super, Candidate, Primary, Foreign), ACID properties, SQL clauses (WHERE vs HAVING, GROUP BY, JOINs), and relational algebra operations are core Computer Awareness questions.",
        traps: [
          "Using WHERE instead of HAVING to filter aggregated GROUP BY results.",
          "Counting NULL values in COUNT(column) — COUNT(*) counts NULL rows, COUNT(col) skips NULLs."
        ],
        example: "SQL Order of Execution: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.",
        formulas: [
          "ACID: Atomicity, Consistency, Isolation, Durability",
          "Relational Algebra: σ (Select rows), π (Project cols), ⋈ (Join)",
          "Primary Key = Candidate Key chosen to uniquely identify tuples (NOT NULL + UNIQUE)"
        ]
      },
      [
        { label: "GeeksforGeeks: DBMS Tutorials", url: "https://www.geeksforgeeks.org/dbms/" },
        { label: "GeeksforGeeks: SQL Tutorial", url: "https://www.geeksforgeeks.org/sql-tutorial/" }
      ],
      [
        {
          question: "Which SQL clause is used to filter groups created by GROUP BY?",
          options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
          correctIndex: 1,
          explanation: "WHERE filters individual rows before grouping; HAVING filters groups after aggregation."
        },
        {
          question: "Which ACID property guarantees that a transaction executes completely or not at all?",
          options: ["Consistency", "Isolation", "Atomicity", "Durability"],
          correctIndex: 2,
          explanation: "Atomicity is the 'all-or-nothing' property of transactions."
        },
        {
          question: "In Relational Algebra, which operator selects a subset of rows satisfying a predicate?",
          options: ["Projection (π)", "Selection (σ)", "Union (∪)", "Cartesian Product (×)"],
          correctIndex: 1,
          explanation: "Selection (σ) filters rows; Projection (π) chooses columns."
        }
      ]
    ),

    // ================= UNIT 4: Calculus II & Vectors =================
    node(
      "u4-diff", "unit-4", "math", "Differentiation & AOD", 30,
      {
        summary: "Chain rule, implicit/parametric differentiation, tangent/normal slopes, Rolle's & Lagrange Mean Value Theorems, and Maxima/Minima word problems.",
        traps: [
          "Evaluating d/dx [f(g(x))] without multiplying by g'(x).",
          "Checking f'(c) = 0 without verifying f''(c) sign or endpoints on a closed interval [a, b]."
        ],
        example: "Problem: Find local minimum of f(x) = x + 4/x for x > 0.\nSolution: f'(x) = 1 - 4/x^2 = 0 => x = 2. f''(2) = 8/8 = 1 > 0 => min value = 2 + 4/2 = 4.",
        formulas: [
          "d/dx (x^x) = x^x (1 + ln x)",
          "Tangent slope = dy/dx; Normal slope = -dx/dy",
          "LMVT: f'(c) = [f(b) - f(a)] / (b - a)"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Derivatives", url: "https://tutorial.math.lamar.edu/Classes/CalcI/DerivativesIntro.aspx" }
      ],
      [
        {
          question: "What is the derivative of ln(sin x)?",
          options: ["1 / sin x", "tan x", "cot x", "sec x"],
          correctIndex: 2,
          explanation: "By chain rule: (1 / sin x) * cos x = cot x."
        },
        {
          question: "At the point of inflection of a smooth curve:",
          options: ["f'(x) = 0 always", "f''(x) changes sign", "f(x) = 0", "Slope is vertical"],
          correctIndex: 1,
          explanation: "An inflection point is where concavity (sign of f''(x)) changes."
        },
        {
          question: "For x > 0, the minimum value of x + 9/x is:",
          options: ["3", "6", "9", "12"],
          correctIndex: 1,
          explanation: "By AM ≥ GM: (x + 9/x)/2 ≥ √9 = 3 => x + 9/x ≥ 6."
        }
      ]
    ),
    node(
      "u4-integ", "unit-4", "math", "Integration & Area Under Curves", 35,
      {
        summary: "Indefinite techniques (substitution, partial fractions, by-parts ILATE) plus Definite King's Property ∫_a^b f(x)dx = ∫_a^b f(a+b-x)dx and odd/even symmetry save huge time in NIMCET.",
        traps: [
          "Forgetting to check whether the integrand is odd on [-a, a] before computing an ugly integral.",
          "Forgetting absolute value when computing geometric area below the x-axis."
        ],
        example: "Problem: Evaluate ∫_0^(π/2) [sinx / (sinx + cosx)] dx.\nSolution: By King's property I = ∫ [cosx / (cosx + sinx)] dx. Adding gives 2I = ∫_0^(π/2) 1 dx = π/2 => I = π/4.",
        formulas: [
          "King's Property: ∫_a^b f(x)dx = ∫_a^b f(a + b - x)dx",
          "∫ e^x [f(x) + f'(x)] dx = e^x · f(x) + C",
          "∫_-a^a f(x)dx = 0 if f(-x) = -f(x) (odd)"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Integrals", url: "https://tutorial.math.lamar.edu/Classes/CalcI/IntegralsIntro.aspx" }
      ],
      [
        {
          question: "What is the value of ∫_-2^2 (x^3 + sin x) dx?",
          options: ["4", "8", "0", "-4"],
          correctIndex: 2,
          explanation: "Both x^3 and sin x are odd functions integrated over symmetric [-2, 2], so integral = 0."
        },
        {
          question: "Evaluate ∫ e^x (sin x + cos x) dx:",
          options: ["e^x cos x + C", "e^x sin x + C", "-e^x sin x + C", "e^x (sin x - cos x) + C"],
          correctIndex: 1,
          explanation: "Uses ∫ e^x [f(x) + f'(x)] dx = e^x f(x) + C with f(x) = sin x."
        },
        {
          question: "Find the area bounded by y = x^2, x-axis, x = 0, and x = 3:",
          options: ["3", "6", "9", "27"],
          correctIndex: 2,
          explanation: "∫_0^3 x^2 dx = [x^3 / 3]_0^3 = 27 / 3 = 9."
        }
      ]
    ),
    node(
      "u4-de", "unit-4", "math", "Differential Equations", 25,
      {
        summary: "Order vs Degree (must be polynomial in derivatives!), Variable Separable, Homogeneous equations, and Linear ODEs dy/dx + P(x)y = Q(x) with Integrating Factor e^(∫P dx).",
        traps: [
          "Reading degree when derivatives are trapped inside sin(dy/dx), e^(y'), or fractional powers.",
          "Dropping the arbitrary constant C inside the integral before multiplying by the Integrating Factor."
        ],
        example: "Problem: Find Integrating Factor of dy/dx + (2/x)y = x^2.\nSolution: P(x) = 2/x. IF = e^(∫ 2/x dx) = e^(2 ln x) = x^2.",
        formulas: [
          "Order = highest derivative order; Degree = power of highest order derivative (after clearing radicals/transcendentals)",
          "Linear DE: dy/dx + Py = Q => IF = e^(∫P dx); Solution: y·(IF) = ∫ Q·(IF) dx + C"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Differential Equations", url: "https://tutorial.math.lamar.edu/Classes/DE/DE.aspx" }
      ],
      [
        {
          question: "What is the order and degree of (d^2y/dx^2)^3 + (dy/dx)^4 + y = 0?",
          options: ["Order 2, Degree 3", "Order 3, Degree 2", "Order 2, Degree 4", "Order 4, Degree 2"],
          correctIndex: 0,
          explanation: "Highest derivative is d^2y/dx^2 (order 2) raised to power 3 (degree 3)."
        },
        {
          question: "What is the integrating factor of dy/dx + y tan x = sec x?",
          options: ["cos x", "sec x", "sin x", "e^(tan x)"],
          correctIndex: 1,
          explanation: "∫ tan x dx = ln|sec x|, so IF = e^(ln|sec x|) = sec x."
        },
        {
          question: "The degree of d^2y/dx^2 + sin(dy/dx) = 0 is:",
          options: ["1", "2", "0", "Not defined"],
          correctIndex: 3,
          explanation: "Because sin(dy/dx) is not a polynomial in derivatives, degree is not defined."
        }
      ]
    ),
    node(
      "u4-vec", "unit-4", "math", "Vectors & 3D Geometry", 30,
      {
        summary: "Dot product (angles, projection), Cross product (area, perpendicular vector), Scalar Triple Product [a b c] (volume & coplanarity), and shortest distance between skew lines.",
        traps: [
          "Using |a × b| as triangle area without dividing by 2 (triangle area = 1/2 |a × b|).",
          "Confusing scalar projection (a·b̂) with vector projection ((a·b̂) b̂)."
        ],
        example: "Problem: Find angle between a = i + j and b = j + k.\nSolution: a·b = 1, |a| = √2, |b| = √2. cosθ = 1 / 2 => θ = 60°.",
        formulas: [
          "Projection of a on b = (a · b) / |b|",
          "Triangle area = (1/2) |a × b|; Tetrahedron vol = (1/6) |[a b c]|",
          "Coplanar vectors <=> [a b c] = 0"
        ]
      },
      [
        { label: "Khan Academy: Vectors", url: "https://www.khanacademy.org/math/linear-algebra/vectors-and-spaces" }
      ],
      [
        {
          question: "If a and b are unit vectors and |a + b| = √3, find a · b:",
          options: ["0", "1/2", "-1/2", "1"],
          correctIndex: 1,
          explanation: "|a+b|^2 = |a|^2 + |b|^2 + 2a·b => 3 = 1 + 1 + 2a·b => a·b = 1/2."
        },
        {
          question: "What is the scalar triple product [i j k]?",
          options: ["0", "1", "-1", "3"],
          correctIndex: 1,
          explanation: "i · (j × k) = i · i = 1."
        },
        {
          question: "Vectors a = 2i - j + k and b = i + 2j + λk are perpendicular when λ =",
          options: ["0", "1", "-1", "2"],
          correctIndex: 0,
          explanation: "a · b = 2(1) + (-1)(2) + 1(λ) = λ = 0."
        }
      ]
    ),
    node(
      "u4-syllogism", "unit-4", "reasoning", "Syllogism & Data Interpretation", 25,
      {
        summary: "Draw minimal Venn diagrams for Syllogism ('All', 'Some', 'No', 'Either-Or' complementary pairs). For Data Interpretation, use percentage-fraction equivalents (1/6 = 16.67%, 1/8 = 12.5%) for rapid mental estimation.",
        traps: [
          "Marking a conclusion true when it holds in ONE Venn diagram instead of ALL valid diagrams.",
          "Missing 'Either I or II follows' when both conclusions are individually false and form a complementary pair."
        ],
        example: "Complementary 'Either-Or' pairs: (Some A are B) + (No A are B), OR (All A are B) + (Some A are not B).",
        formulas: [
          "1/3 = 33.3%, 1/6 = 16.67%, 1/7 = 14.28%, 1/8 = 12.5%, 1/9 = 11.11%",
          "Successive % change: a + b + (ab)/100"
        ]
      },
      [
        { label: "IndiaBIX: Syllogism", url: "https://www.indiabix.com/logical-reasoning/logical-deduction/" },
        { label: "IndiaBIX: Data Interpretation", url: "https://www.indiabix.com/data-interpretation/questions-and-answers/" }
      ],
      [
        {
          question: "Statements: All pens are books. All books are tables. Conclusion: All pens are tables.",
          options: ["Definitely True", "Definitely False", "Cannot be determined", "Partially True"],
          correctIndex: 0,
          explanation: "Pens ⊂ Books ⊂ Tables => All pens are definitely tables."
        },
        {
          question: "If a price rises by 20% and then drops by 20%, the net change is:",
          options: ["0%", "4% increase", "4% decrease", "2% decrease"],
          correctIndex: 2,
          explanation: "+20 - 20 + (20)(-20)/100 = -4% (4% decrease)."
        },
        {
          question: "Statements: Some cats are dogs. No dog is a lion. Which definitely follows?",
          options: ["All cats are lions", "Some cats are not lions", "No cat is a lion", "All lions are cats"],
          correctIndex: 1,
          explanation: "The cats that are dogs cannot be lions, so at least some cats are not lions."
        }
      ]
    ),
    node(
      "u4-english", "unit-4", "english", "English Grammar, Vocab & RC", 20,
      {
        summary: "General English carries 10 questions (+4 / -1 = 40 marks) in Part III. Focus on Subject-Verb Agreement, Prepositions, Active/Passive & Direct/Indirect speech, Idioms, Synonyms/Antonyms, and concise Reading Comprehension.",
        traps: [
          "Matching verb to a prepositional object instead of the main subject ('The quality of the apples IS good').",
          "Using 'neither/either' with plural verbs instead of singular."
        ],
        example: "Rule: 'Neither of the two candidates WAS selected' (singular verb after 'neither of').",
        formulas: [
          "As well as / Along with / Together with -> verb agrees with FIRST subject",
          "Either..or / Neither..nor -> verb agrees with NEAREST subject"
        ]
      },
      [
        { label: "IndiaBIX: Verbal Ability", url: "https://www.indiabix.com/verbal-ability/questions-and-answers/" }
      ],
      [
        {
          question: "Choose the grammatically correct sentence:",
          options: [
            "Neither the teacher nor the students was present.",
            "Neither the teacher nor the students were present.",
            "Neither the teacher or the students were present.",
            "Neither the teacher nor the students is present."
          ],
          correctIndex: 1,
          explanation: "With 'neither...nor', the verb agrees with the nearer subject ('students' -> plural 'were')."
        },
        {
          question: "Synonym of 'UBIQUITOUS':",
          options: ["Rare", "Omnipresent", "Secretive", "Temporary"],
          correctIndex: 1,
          explanation: "Ubiquitous means present or found everywhere (omnipresent)."
        },
        {
          question: "Meaning of the idiom 'To hit the nail on the head':",
          options: ["To cause injury", "To describe exactly what is causing a situation", "To postpone a plan", "To work inefficiently"],
          correctIndex: 1,
          explanation: "'Hit the nail on the head' means to be completely accurate or pinpoint the exact truth."
        }
      ]
    ),

    // ================= UNIT 5: PYQ Sprint & Sectional Mocks =================
    node(
      "u5-math-sprint", "unit-5", "math", "Math 70-Min Speed Sprint", 35,
      {
        summary: "Part I gives 70 minutes for 50 questions (84 seconds/question). Use a 2-pass strategy: Pass 1 (35m) solves all direct formula & substitution Qs; Pass 2 (35m) tackles multi-step Calculus & P&C.",
        traps: [
          "Spending 5 minutes on a single tough integration question and leaving 4 easy Matrix/Set Qs unseen.",
          "Guessing blindly at -3 negative marking (each wrong Math Q wipes 25% of a +12 win)."
        ],
        example: "Option Elimination: For trigonometric or sequence identities, plug n = 1, 2 or θ = 0°, 45° to eliminate 3 options in 15 seconds.",
        formulas: [
          "Target Pass 1: 22-25 high-confidence Qs in first 35 mins",
          "Skip threshold: If no path within 45 seconds, Mark for Review and move"
        ]
      },
      [
        { label: "Official NIMCET Portal", url: "https://nimcet.admissions.nic.in/" }
      ],
      [
        {
          question: "In NIMCET Part I, how many marks are lost for 4 wrong Mathematics answers?",
          options: ["-4", "-8", "-12", "-16"],
          correctIndex: 2,
          explanation: "Each wrong Math answer deducts 3 marks: 4 × (-3) = -12."
        },
        {
          question: "Which test-taking technique checks an algebraic identity by testing n = 1 or n = 2?",
          options: ["Integration by parts", "Option substitution / Boundary check", "L'Hopital's rule", "Cramer's rule"],
          correctIndex: 1,
          explanation: "Plugging simple valid values quickly eliminates inconsistent formula options."
        },
        {
          question: "If you answer 30 Math Qs correctly and 4 incorrectly (rest skipped), what is your Part I score?",
          options: ["360", "348", "340", "352"],
          correctIndex: 1,
          explanation: "30(12) + 4(-3) = 360 - 12 = 348."
        }
      ]
    ),
    node(
      "u5-reason-sprint", "unit-5", "reasoning", "Reasoning 30-Min Accuracy Sprint", 30,
      {
        summary: "Part II awards +6 / -1.5 across 40 questions in 30 minutes (45 seconds/question). Target 90%+ accuracy by tackling Series, Coding, Blood Relations, and Syllogism before dense Seating Puzzles.",
        traps: [
          "Getting stuck on a 5-clue puzzle before picking off fast standalone questions.",
          "Misreading 'NOT' or 'EXCEPT' in Statement & Conclusion items."
        ],
        example: "Time split: 15 mins for quick standalone Qs (22-25 Qs) + 15 mins for 2-3 DI/Puzzle sets.",
        formulas: [
          "40 Qs × 6 marks = 240 marks (24% of exam)",
          "Negative ratio = 1.5 / 6 = 25%"
        ]
      },
      [
        { label: "IndiaBIX: Logical Reasoning", url: "https://www.indiabix.com/logical-reasoning/questions-and-answers/" }
      ],
      [
        {
          question: "How much time is allotted strictly to Part II (Reasoning) in NIMCET?",
          options: ["20 minutes", "30 minutes", "45 minutes", "70 minutes"],
          correctIndex: 1,
          explanation: "Part II runs for exactly 30 minutes and locks before Part III."
        },
        {
          question: "If 32 Reasoning Qs are correct and 4 are wrong, what is the net Part II score?",
          options: ["192", "186", "180", "188"],
          correctIndex: 1,
          explanation: "32(6) - 4(1.5) = 192 - 6 = 186."
        },
        {
          question: "Why should puzzle clusters be tackled after standalone reasoning items?",
          options: [
            "Puzzles carry fewer marks",
            "Standalone Qs guarantee fast, low-risk marks first",
            "You can go back from Part III to Part II",
            "Negative marking doesn't apply to standalone Qs"
          ],
          correctIndex: 1,
          explanation: "Securing fast standalone Qs first protects your score against a time-consuming puzzle trap."
        }
      ]
    ),
    node(
      "u5-cs-sprint", "unit-5", "computer", "CS & English 20-Min Sprint", 30,
      {
        summary: "Part III combines 20 Computer Awareness Qs (+6/-1.5 = 120) and 10 General English Qs (+4/-1 = 40) inside 20 minutes. Notice Computer Qs are worth 50% more per question than English (+6 vs +4)!",
        traps: [
          "Spending 8 minutes on a long English RC passage while leaving +6 Computer Awareness questions unattempted.",
          "Confusing bit vs byte units (1 KB = 1024 B vs 1 Kbps = 1000 bps in networking)."
        ],
        example: "Recommended Part III split: 13 mins for 20 Computer Awareness Qs -> 7 mins for 10 General English Qs.",
        formulas: [
          "Computer: 20 × 6 = 120 marks; English: 10 × 4 = 40 marks",
          "Part III Total = 160 marks in 20 minutes"
        ]
      },
      [
        { label: "GeeksforGeeks: CS Fundamentals", url: "https://www.geeksforgeeks.org/computer-science-projects/" }
      ],
      [
        {
          question: "In Part III, how many marks does one correct Computer Awareness answer yield?",
          options: ["4", "6", "8", "12"],
          correctIndex: 1,
          explanation: "Computer Awareness carries +6 for correct and -1.5 for wrong."
        },
        {
          question: "What is the maximum combined score of Part III?",
          options: ["120", "160", "200", "240"],
          correctIndex: 1,
          explanation: "120 (Computer) + 40 (English) = 160 marks."
        },
        {
          question: "How many bits equal 1 nibble?",
          options: ["2", "4", "8", "16"],
          correctIndex: 1,
          explanation: "1 nibble = 4 bits (one hexadecimal digit)."
        }
      ]
    ),
    node(
      "u5-pyq-drill", "unit-5", "math", "PYQ Pattern Integration Drill", 40,
      {
        summary: "Previous Year Questions reveal recurring NIMCET hybrids: Matrices + Complex Numbers, Determinants + AP/GP, Limits + Definite Integrals, and Vector + 3D planes.",
        traps: [
          "Memorizing PYQ answers without understanding why the alternate options were constructed as traps."
        ],
        example: "Strategy: After every timed PYQ drill, send wrong questions directly to your Mistake Log and tag the root cause (Concept / Silly Error / Time).",
        formulas: [
          "Target overall score benchmark for top NITs: 550–650+ / 1,000",
          "Never leave Part I early; use spare seconds to re-verify signs in marked Qs"
        ]
      },
      [
        { label: "Official NIMCET Information Portal", url: "https://nimcet.admissions.nic.in/" }
      ],
      [
        {
          question: "Once Part I timer expires in NIMCET, can you return to Part I during Part II?",
          options: ["Yes, anytime", "Only for marked questions", "No, parts are strictly locked forward-only", "Only in the last 5 minutes"],
          correctIndex: 2,
          explanation: "NIMCET enforces strict forward-only section locking."
        },
        {
          question: "What is the total mark value of the entire NIMCET examination?",
          options: ["800", "1000", "1200", "600"],
          correctIndex: 1,
          explanation: "600 (Math) + 240 (Reasoning) + 120 (CS) + 40 (English) = 1,000 marks."
        },
        {
          question: "How many marks are deducted for an unattempted question?",
          options: ["-1", "-0.5", "0", "-3"],
          correctIndex: 2,
          explanation: "Unattempted questions carry zero penalty (0 marks)."
        }
      ]
    ),

    // ================= UNIT 6: Final Peak & Mistake Mastery =================
    node(
      "u6-formula", "unit-6", "math", "High-Yield Formula Recall", 35,
      {
        summary: "Compress all 18 Math chapters onto a single active recall routine: Conic tangents, Standard integrals, Matrix adjoints, Binomial coefficients, and Trig transformations.",
        traps: [
          "Passive reading of formula sheets instead of writing them from memory first and checking gaps."
        ],
        example: "Active Recall Drill: Write 10 Calculus + 10 Coordinate formulas on blank paper in 5 minutes; review only the missed ones.",
        formulas: [
          "∫ dx / (x^2 + a^2) = (1/a) tan^-1(x/a) + C",
          "∫ dx / √(a^2 - x^2) = sin^-1(x/a) + C",
          "Area of ellipse x^2/a^2 + y^2/b^2 = 1 is πab"
        ]
      },
      [
        { label: "Paul's Online Math Notes: Cheat Sheets", url: "https://tutorial.math.lamar.edu/cheat_sheets.aspx" }
      ],
      [
        {
          question: "What is the area enclosed by the ellipse x^2/16 + y^2/9 = 1?",
          options: ["12π", "25π", "7π", "144π"],
          correctIndex: 0,
          explanation: "a = 4, b = 3 => Area = πab = 12π."
        },
        {
          question: "What is ∫ dx / (x^2 + 9)?",
          options: ["(1/3) tan^-1(x/3) + C", "tan^-1(x/3) + C", "(1/9) tan^-1(x/9) + C", "ln(x^2 + 9) + C"],
          correctIndex: 0,
          explanation: "With a = 3: (1/3) tan^-1(x/3) + C."
        },
        {
          question: "If f(x) is an even function, ∫_-a^a f(x) dx equals:",
          options: ["0", "2 ∫_0^a f(x) dx", "∫_0^a f(x) dx", "a · f(a)"],
          correctIndex: 1,
          explanation: "Symmetric area doubles over [0, a] for even functions."
        }
      ]
    ),
    node(
      "u6-mistakes", "unit-6", "reasoning", "Mistake Log Re-Solve Cycle", 35,
      {
        summary: "Your Mistake Log is your highest-ROI asset in the final month. Re-solve every logged mistake blindly without looking at the solution; only archive it after two clean consecutive solves.",
        traps: [
          "Reading your old Mistake Log passively and thinking 'Oh yeah, I know that now' without re-computing."
        ],
        example: "Protocol: Open Library -> Filter 'Mistake Log' -> Solve 10 logged mistakes daily before starting any new test.",
        formulas: [
          "3 Mistake Root Causes: (1) Formula Gap, (2) Misread Condition, (3) Arithmetic Slip"
        ]
      },
      [
        { label: "IndiaBIX: Logical Puzzles", url: "https://www.indiabix.com/puzzles/number-puzzles/" }
      ],
      [
        {
          question: "When should a topic drop out of your Spaced-Repetition 'Review Today' queue?",
          options: [
            "After reading the title once",
            "When confidence is raised to 3+ stars and practice accuracy improves",
            "Never",
            "Only after resetting localStorage"
          ],
          correctIndex: 1,
          explanation: "Raising topic confidence (3-5 stars) and logging accurate attempts clears it from urgent review."
        },
        {
          question: "If you cut 4 silly errors in Math (-3 each -> +12 each), how many total marks do you gain?",
          options: ["12", "48", "60", "36"],
          correctIndex: 2,
          explanation: "Turning -3 into +12 is a +15 swing per question: 4 × 15 = +60 marks!"
        },
        {
          question: "Which type of error is fixed by writing units and constraints before solving?",
          options: ["Hardware failure", "Misread condition / Sign slip", "Network latency", "Syntax error"],
          correctIndex: 1,
          explanation: "Explicitly noting domain and signs catches condition misreads immediately."
        }
      ]
    ),
    node(
      "u6-cprog", "unit-6", "computer", "C Programming, Normalization & Internet", 35,
      {
        summary: "Wrap up Computer Awareness with C pointers/precedence/output tracing, Normal Forms (1NF -> 2NF -> 3NF -> BCNF), and Internet protocols (DNS, DHCP, HTTP, IPv4/IPv6).",
        traps: [
          "Missing operator precedence in C (e.g. *p++ increments the pointer, (*p)++ increments the value).",
          "Confusing 3NF (no transitive dependency of non-prime attribute) with BCNF (every determinant must be a superkey)."
        ],
        example: "C Precedence Check: `++` and `*` (right-to-left unary). `*p++` returns `*p`, then advances pointer `p`.",
        formulas: [
          "1NF: Atomic values | 2NF: No partial dependency | 3NF: No transitive dep | BCNF: Determinant is superkey",
          "IPv4 = 32 bits (4 octets); IPv6 = 128 bits (hex); MAC = 48 bits"
        ]
      },
      [
        { label: "GeeksforGeeks: C Programming", url: "https://www.geeksforgeeks.org/c-programming-language/" },
        { label: "GeeksforGeeks: Database Normalization", url: "https://www.geeksforgeeks.org/normal-forms-in-dbms/" }
      ],
      [
        {
          question: "How many bits are in an IPv4 address vs an IPv6 address?",
          options: ["16 and 64", "32 and 128", "32 and 64", "48 and 128"],
          correctIndex: 1,
          explanation: "IPv4 uses 32-bit addresses; IPv6 uses 128-bit addresses."
        },
        {
          question: "Which normal form ensures that for every non-trivial functional dependency X -> Y, X is a superkey?",
          options: ["1NF", "2NF", "3NF", "BCNF"],
          correctIndex: 3,
          explanation: "Boyce-Codd Normal Form (BCNF) requires every determinant X in X -> Y to be a superkey."
        },
        {
          question: "In C, what is the size of an array `int a[5]` if `sizeof(int)` is 4 bytes?",
          options: ["5 bytes", "10 bytes", "20 bytes", "4 bytes"],
          correctIndex: 2,
          explanation: "5 elements × 4 bytes = 20 bytes."
        }
      ]
    ),
    node(
      "u6-final-sim", "unit-6", "math", "Full-Length NIMCET Simulation", 50,
      {
        summary: "Simulate exam morning (9:00 AM–11:00 AM) with zero phone distractions, strict 70m/30m/20m locks, and rough sheets only. Validate pacing across all 3 parts.",
        traps: [
          "Changing your pacing strategy on exam day instead of sticking to what worked in timed mocks."
        ],
        example: "Checklist: Launch Practice Tab -> NIMCET Timed Mock Mode -> Complete all 3 locked sections -> Send mistakes to Mistake Log.",
        formulas: [
          "Part I: 70m (Math) -> Part II: 30m (Reasoning) -> Part III: 20m (CS + English)",
          "Negative marking is always 25% of positive marks"
        ]
      },
      [
        { label: "Official NIMCET Portal", url: "https://nimcet.admissions.nic.in/" }
      ],
      [
        {
          question: "What is the exact duration of Part III in the NIMCET exam?",
          options: ["15 mins", "20 mins", "25 mins", "30 mins"],
          correctIndex: 1,
          explanation: "Part III (20 Computer + 10 English Qs) lasts 20 minutes combined."
        },
        {
          question: "Which subject accounts for 60% of total NIMCET marks?",
          options: ["Analytical Reasoning", "Computer Awareness", "Mathematics", "General English"],
          correctIndex: 2,
          explanation: "Mathematics carries 600 out of 1,000 marks (60%)."
        },
        {
          question: "What is the penalty for a wrong General English answer?",
          options: ["-1", "-1.5", "-3", "-0.25"],
          correctIndex: 0,
          explanation: "General English awards +4 for correct and -1 for wrong."
        }
      ]
    )
  ];

  const CURATED_LIBRARY = [
    {
      subject: "math",
      title: "Paul's Online Math Notes",
      desc: "Clear, self-contained Algebra, Calculus I/II, and Differential Equations notes & cheat sheets.",
      url: "https://tutorial.math.lamar.edu/"
    },
    {
      subject: "math",
      title: "Khan Academy Mathematics",
      desc: "Interactive mastery modules for Linear Algebra, Vectors, Complex Numbers, and Probability.",
      url: "https://www.khanacademy.org/math"
    },
    {
      subject: "reasoning",
      title: "IndiaBIX Logical Reasoning",
      desc: "Topic-wise practice banks for Series, Blood Relations, Syllogism, Seating & Data Interpretation.",
      url: "https://www.indiabix.com/logical-reasoning/questions-and-answers/"
    },
    {
      subject: "computer",
      title: "GeeksforGeeks CS Core",
      desc: "Structured tutorials on Data Representation, OS, DBMS/SQL, Normalization, C Basics, and Networks.",
      url: "https://www.geeksforgeeks.org/"
    },
    {
      subject: "english",
      title: "IndiaBIX Verbal Ability",
      desc: "Practice drills for Sentence Correction, Synonyms/Antonyms, Idioms, and Reading Comprehension.",
      url: "https://www.indiabix.com/verbal-ability/questions-and-answers/"
    },
    {
      subject: "math",
      title: "Official NIMCET Portal",
      desc: "Official exam notifications, information brochure, syllabus updates, and participating NITs.",
      url: "https://nimcet.admissions.nic.in/"
    }
  ];

  const SEED_NOTES = [
    {
      id: "note-1",
      subject: "math",
      topic: "Quadratic Equations",
      title: "Quadratic Roots & Location Formulas",
      tag: "Formula",
      pinned: true,
      content: [
        "### Standard Form: `ax^2 + bx + c = 0`",
        "- **Sum of roots:** `alpha + beta = -b / a`",
        "- **Product of roots:** `alpha * beta = c / a`",
        "- **Difference:** `|alpha - beta| = sqrt(D) / |a|`",
        "- If `a + b + c = 0`, then `x = 1` is always a root."
      ].join("\n"),
      updatedAt: new Date().toISOString()
    },
    {
      id: "note-2",
      subject: "computer",
      topic: "Binary & Data Representation",
      title: "2's Complement & Hex Conversion Shortcuts",
      tag: "Shortcut",
      pinned: true,
      content: [
        "### Fast Conversions",
        "- **Binary to Hex:** Group into 4 bits from right.",
        "- **Binary to Octal:** Group into 3 bits from right.",
        "- **2's Complement Shortcut:** Copy bits from right up to the first `1`, then flip everything to its left.",
        "- **Signed Range (n bits):** `-2^(n-1)` to `2^(n-1) - 1`."
      ].join("\n"),
      updatedAt: new Date().toISOString()
    },
    {
      id: "note-3",
      subject: "math",
      topic: "Integration & Area Under Curves",
      title: "Definite Integral Symmetry & King's Property",
      tag: "Formula",
      pinned: true,
      content: [
        "### High-Speed Integral Identities",
        "- **King's Property:** `int_a^b f(x)dx = int_a^b f(a + b - x)dx`",
        "- **Odd integrand on [-a, a]:** `0`",
        "- **Euler pattern:** `int e^x [f(x) + f'(x)] dx = e^x f(x) + C`"
      ].join("\n"),
      updatedAt: new Date().toISOString()
    },
    {
      id: "note-4",
      subject: "reasoning",
      topic: "Syllogism & Data Interpretation",
      title: "Syllogism Minimum-Overlap Trap",
      tag: "Mistake Log",
      pinned: false,
      content: [
        "### Mistake Made",
        "Marked 'Some A are not B' as definitely true when only 'Some A are B' was given.",
        "- **Rule:** 'Some A are B' does NOT rule out 'All A are B'.",
        "- Always draw both the minimum-overlap and full-containment Venn diagrams."
      ].join("\n"),
      updatedAt: new Date().toISOString()
    }
  ];

  // Build seed MCQs directly from sample nodes + dedicated extras
  const SEED_MCQS = [
    {
      id: "q-seed-1",
      subject: "math",
      topic: "Set Theory & Relations",
      question: "If n(A) = 20, n(B) = 25, and n(A ∪ B) = 35, what is n(A ∩ B)?",
      options: ["5", "10", "15", "20"],
      correctIndex: 1,
      explanation: "n(A ∩ B) = 20 + 25 - 35 = 10."
    },
    {
      id: "q-seed-2",
      subject: "math",
      topic: "Permutations & Combinations",
      question: "In how many ways can the letters of 'NIMCET' be arranged so vowels always stay together?",
      options: ["120", "240", "360", "720"],
      correctIndex: 1,
      explanation: "Treat (IE) as 1 block + 4 consonants = 5 units -> 5! * 2! = 240."
    },
    {
      id: "q-seed-3",
      subject: "math",
      topic: "Limits & Continuity",
      question: "What is lim(x -> 0) (sin 5x) / x ?",
      options: ["0", "1", "5", "1/5"],
      correctIndex: 2,
      explanation: "5 * lim(x->0) (sin 5x)/(5x) = 5."
    },
    {
      id: "q-seed-4",
      subject: "math",
      topic: "Probability",
      question: "Two fair dice are thrown. What is the probability of getting a sum of 9?",
      options: ["1/6", "1/9", "1/12", "5/36"],
      correctIndex: 1,
      explanation: "Favorable pairs: (3,6), (4,5), (5,4), (6,3) = 4/36 = 1/9."
    },
    {
      id: "q-seed-5",
      subject: "reasoning",
      topic: "Number & Letter Series",
      question: "Find the next number: 2, 6, 12, 20, 30, ?",
      options: ["40", "42", "44", "38"],
      correctIndex: 1,
      explanation: "Differences are +4, +6, +8, +10, +12 -> 30 + 12 = 42."
    },
    {
      id: "q-seed-6",
      subject: "reasoning",
      topic: "Coding-Decoding & Blood Relations",
      question: "If 'CODE' is written as 'DPEF', how is 'EXAM' written?",
      options: ["FYBN", "FYAN", "EZBN", "FXBN"],
      correctIndex: 0,
      explanation: "Each letter shifts +1: E->F, X->Y, A->B, M->N => FYBN."
    },
    {
      id: "q-seed-7",
      subject: "computer",
      topic: "Binary & Data Representation",
      question: "What is the hexadecimal equivalent of (11010110)₂?",
      options: ["C6", "D6", "D4", "E6"],
      correctIndex: 1,
      explanation: "1101 = D, 0110 = 6 => D6."
    },
    {
      id: "q-seed-8",
      subject: "computer",
      topic: "C Programming, Normalization & Internet",
      question: "Which normal form eliminates transitive functional dependencies of non-prime attributes?",
      options: ["1NF", "2NF", "3NF", "BCNF"],
      correctIndex: 2,
      explanation: "3NF eliminates transitive dependencies."
    },
    {
      id: "q-seed-9",
      subject: "english",
      topic: "English Grammar, Vocab & RC",
      question: "What does the idiom 'To burn the midnight oil' mean?",
      options: [
        "To waste resources",
        "To work or study late into the night",
        "To start an argument",
        "To quit early"
      ],
      correctIndex: 1,
      explanation: "It means working or studying late into the night."
    }
  ];

  function getSeedTasks(todayStr) {
    return [
      { id: "t-1", date: todayStr, type: "Lesson", text: "Complete Unit 1 node: Set Theory & Relations (+25 XP)", done: false },
      { id: "t-2", date: todayStr, type: "Revision", text: "Review Quadratic & Definite Integral formula cards", done: false },
      { id: "t-3", date: todayStr, type: "Practice", text: "Solve 20 Math + 15 Reasoning MCQs under timer", done: false }
    ];
  }

  return {
    EXAM_CONFIG,
    UNITS,
    NODES,
    CURATED_LIBRARY,
    SEED_NOTES,
    SEED_MCQS,
    getSeedTasks
  };
})();
