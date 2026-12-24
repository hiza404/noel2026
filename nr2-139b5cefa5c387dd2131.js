(() => {
  "use strict";
  const e = "https://apiv2.deargift.online/api/v2".replace(/\/+$/, ""),
    s = new Set(),
    h = (i) => String(i?.uid || i?.id || i?._id || "");
  let a = "",
    r = null,
    w = "";

  function o(i, b = !0) {
    if (i && (!h(i.user) || typeof i.token != "string" || !i.token))
      throw new Error("Không nhận được phiên đăng nhập hợp lệ. Hãy thử lại.");
    ((a = i?.token || ""), (r = i?.user || null), (w = ""));
    try {
      if (b && i)
        (localStorage.setItem("user", JSON.stringify(r)),
          localStorage.setItem("user_uid", h(r)),
          localStorage.setItem("token", a));
      else if (b)
        for (const p of ["token", "refreshToken", "user", "user_uid"])
          localStorage.removeItem(p);
    } catch {}
    for (const p of s)
      try {
        p(r);
      } catch (y) {
        console.error(y);
      }
    return r;
  }
  async function u(
    i,
    {
      method: b = "GET",
      body: p,
      headers: y,
      signal: E,
      auth: T = !1,
      timeout: q = 2e4,
    } = {},
  ) {
    const x = T && a;
    if (i === "/pricing/noelroom") {
      return {
        templateType: "noelroom",
        published: true,
        defaultCurrency: "VND",
        features: {
          base: { price: 0, priceUsd: 0, label: "Website Nhà Noel" },
          intro: { price: 0, priceUsd: 0, label: "Tiêu đề ngoài và trong nhà" },
          wall: { price: 0, priceUsd: 0, label: "Chữ trên tường" },
          treePhotos: { price: 0, priceUsd: 0, label: "Ảnh trên cây thông" },
          globePhoto: { price: 0, priceUsd: 0, label: "Quả cầu tuyết" },
          window: { price: 0, priceUsd: 0, label: "Ngoài cửa sổ" },
          snowman: { price: 0, priceUsd: 0, label: "Lời nhắn của người tuyết" },
          letter: { price: 0, priceUsd: 0, label: "Thư Giáng sinh" },
          cinemaVideo: { price: 0, priceUsd: 0, label: "Máy chiếu phim" },
          voiceAudio: { price: 0, priceUsd: 0, label: "Băng ghi âm" },
          customSlug: { price: 0, priceUsd: 0, label: "Tên liên kết riêng" },
        },
        expiration: {
          "1month": { price: 0, priceUsd: 0, label: "30 ngày", days: 30 },
          forever: { price: 0, priceUsd: 0, label: "Vĩnh viễn", days: null },
        },
        packages: [],
        tipEnabled: false,
        pricingMode: "per_feature",
        creationEnabled: true,
        backgroundMusic: {
          library: "shared",
          occasion: "noel",
          included: true,
        },
        creationExpiration: "forever",
      };
    }
    if (i === "/music/shared?occasion=noel") {
      try {
        const plRes = await fetch("./music/playlist.json", {
          cache: "no-store",
        });
        if (plRes.ok) {
          const pl = await plRes.json();
          if (pl && Array.isArray(pl.items)) return pl;
        }
      } catch {}
      return {
        items: [
          {
            assetId: "noel-bgm",
            name: "Nhạc Noel 2",
            durationSec: 63,
            url: "./music/noel-bgm.mp3",
          },
          {
            assetId: "noinaycoanh",
            name: "Nơi Này Có Anh",
            durationSec: 210,
            url: "/musics/noinaycoanh.mp3",
          },
        ],
      };
    }
    if (T && !x)
      throw Object.assign(new Error("Vui lòng đăng nhập lại."), {
        status: 401,
        code: "LOGIN_REQUIRED",
      });
    const I = new AbortController(),
      k = () => I.abort(),
      M = setTimeout(k, q);
    E?.addEventListener("abort", k, {
      once: !0,
    });
    try {
      E?.aborted && k();
      const P = {
        method: b,
        headers: { ...y },
        signal: I.signal,
        referrerPolicy: "no-referrer",
        redirect: "error",
        cache: "no-store",
        credentials: "omit",
      };
      (x && (P.headers.Authorization = "Bearer " + x),
        p !== void 0 &&
          ((P.headers["Content-Type"] = "application/json"),
          (P.body = JSON.stringify(p))));
      const D =
          ["127.0.0.1", "localhost"].includes(location.hostname) &&
          location.pathname.startsWith("/phong/") &&
          b === "GET" &&
          !T &&
          !y &&
          (i === "/music/shared?occasion=noel" || i === "/pricing/noelroom"),
        K = await fetch((D ? "/api/v2" : e) + i, P),
        S = await K.json().catch((B) => {
          if (I.signal.aborted) throw B;
          return null;
        });
      if (!K.ok || S?.success === !1 || !S || typeof S != "object") {
        x &&
          x === a &&
          K.status === 401 &&
          (o(null),
          (w = "Phiên đăng nhập hết hạn. Hãy đăng nhập lại để tiếp tục."));
        const B =
          S?.error?.message ||
          S?.message ||
          "Không nhận được phản hồi hợp lệ từ DLove.";
        throw Object.assign(new Error(B), {
          status: K.status,
          code: S?.error?.code || S?.code || "INVALID_RESPONSE",
          body: S,
          data: S?.data ?? S,
        });
      }
      return "data" in S ? S.data : S;
    } catch (P) {
      if (E?.aborted) throw P;
      if (I.signal.aborted || P instanceof TypeError) {
        const D = I.signal.aborted;
        throw Object.assign(
          new Error(
            D
              ? "Kết nối quá lâu. Hãy thử lại."
              : "Chưa kết nối được với DLove. Hãy kiểm tra mạng và thử lại.",
          ),
          {
            status: 0,
            code: D ? "REQUEST_TIMEOUT" : "NETWORK_ERROR",
          },
        );
      }
      throw P;
    } finally {
      (clearTimeout(M), E?.removeEventListener("abort", k));
    }
  }

  function N(i) {
    return false;
  }
  const m = N(new URLSearchParams(location.search));
  async function O(i = !1) {
    const b = new URLSearchParams(location.search);
    if (b.has("gift")) return null;
    const p =
      b.has("edit") ||
      m ||
      /\/(tao|sua)-nha-noel\.html$/.test(location.pathname);
    if (!i && !p && b.get("xem") !== "1") return null;
    const y = p && b.get("ticket");
    if (y) {
      (b.delete("ticket"),
        history.replaceState(
          history.state,
          "",
          location.pathname + (b.toString() ? "?" + b : "") + location.hash,
        ),
        o(null));
      try {
        return o(
          await u("/auth/sso-redeem", {
            method: "POST",
            body: {
              ticket: y,
            },
          }),
        );
      } catch {
        return (
          (w =
            "Liên kết đăng nhập đã hết hạn hoặc không dùng được. Hãy đăng nhập lại."),
          null
        );
      }
    }
    let E;
    try {
      E = localStorage.getItem("token");
    } catch {
      return null;
    }
    if (!E) return null;
    try {
      const T = await u("/auth/me", {
        headers: {
          Authorization: "Bearer " + E,
        },
        timeout: 1e4,
      });
      if (localStorage.getItem("token") === E)
        return o({
          token: E,
          user: T.user,
        });
    } catch (T) {
      T.status === 401 || T.status === 403
        ? (localStorage.getItem("token") === E && o(null),
          (w = "Phiên đăng nhập hết hạn. Hãy đăng nhập lại để tiếp tục."))
        : (w =
            "Chưa kiểm tra được phiên đăng nhập. Hãy kiểm tra mạng và thử lại.");
    }
    return null;
  }
  (window.addEventListener("storage", (i) => {
    a &&
      (i.key === "token" || i.key === null) &&
      i.newValue !== a &&
      (o(null, !1),
      (w = "Phiên đăng nhập đã thay đổi ở tab khác. Hãy tải lại trang."));
  }),
    (window.NoelAPI = {
      base: e,
      request: u,
      creating: m,
      ready: O(),
      user: () => r,
      userId: () => h(r),
      async restoreOwner() {
        return (await this.ready, r || O(!0));
      },
      setSession: o,
      sessionMessage: () => w,
      subscribe(i) {
        return (s.add(i), i(r), () => s.delete(i));
      },
    }));
})();
const noelMovieSamples = [
    {
      sampleId: "ngu-ngon-v1",
      name: "Ngủ ngon nhé",
      duration: "0:30",
    },
    {
      sampleId: "chuyen-doi-minh-v1",
      name: "Chuyện đôi mình",
      duration: "0:38",
    },
  ].map((e) => {
    const s = "https://cdn.dlove.vn/samples/noelroom/videos/" + e.sampleId;
    return { ...e, url: s + ".mp4", poster: s + ".jpg" };
  }),
  noelVoiceSample = {
    sampleId: "em-nho-anh-qua-v1",
    name: "Lời nhắn dành cho em",
    duration: "0:20",
    url: "./music/voice-custom.mp3",
  };
async function loadPublishedNoel(e) {
  const s = e.get("id"),
    h = e.get("slug");
  let a;
  if (!h && /^[0-9a-f]{16}$/i.test(s)) a = "/access/noelroom/" + s;
  else if (!s && /^[a-z0-9](?:[a-z0-9]|-(?!-)){1,28}[a-z0-9]$/.test(h || ""))
    a = "/access/by-slug/noelroom/" + h;
  else
    throw Object.assign(Error(), {
      status: 404,
    });
  if (location.protocol === "https:" || location.protocol === "http:") {
    const w = document.createElement("base");
    ((w.href = new URL("./", location.href).href), document.head.append(w));
    const o = h ? "nha-noel/" + h : "nha-noel.html?id=" + s;
    try {
      history.replaceState(null, "", new URL(o, w.href));
    } catch {}
  }
  const r = await window.NoelAPI.request(a);
  if (!r || r.expired || r.paymentRequired || r.success === !1)
    throw Object.assign(Error(), {
      data: r,
    });
  if (
    r.productType !== "noelroom" ||
    (r.configVersion ?? 1) !== 1 ||
    (r.sceneVersion ?? "attic-1") !== "attic-1"
  )
    throw Object.assign(Error(), {
      code: "UNSUPPORTED_ROOM",
    });
  return noelViewFromConfig(r);
}

function noelViewFromConfig(e) {
  function s(h) {
    return h
      ? h instanceof Blob
        ? {
            blob: h,
          }
        : {
            url: h,
          }
      : null;
  }
  return {
    music: e.bgMusic || null,
    character: e.character
      ? {
          id: e.character,
        }
      : null,
    intro: {
      outside: e.outsideTitle,
      inside: e.insideTitle,
    },
    wall: e.wallLines,
    tree: e.treePhotos?.length
      ? {
          blobs: e.treePhotos,
        }
      : null,
    globe:
      e.globePhoto && (e.globeChibi || e.globePhotoCrop)
        ? {
            photo: e.globePhoto,
            ...(e.globeChibi && {
              chibi: e.globeChibi,
            }),
            ...(e.globePhotoCrop && {
              photoCrop: e.globePhotoCrop,
            }),
            ...(e.globeChibi &&
              e.globeChibiCrop && {
                chibiCrop: e.globeChibiCrop,
              }),
          }
        : e.globePhoto,
    window: {
      lines: e.windowWishes || [],
      blobs: e.windowPhotos || [],
    },
    snowman: e.snowmanCaption,
    letter:
      e.letterBody || e.letterGreeting || e.letterSignature
        ? {
            greeting: e.letterGreeting,
            body: e.letterBody,
            signature: e.letterSignature,
          }
        : null,
    cinema:
      noelMovieSamples.find((h) => h.sampleId === e.cinemaSampleId) ||
      s(e.cinemaVideo),
    voice:
      e.voiceSampleId === noelVoiceSample.sampleId
        ? noelVoiceSample
        : s(e.voiceAudio),
    hiddenSections: e.hiddenSections || [],
    watermark: e.showWatermark === !0,
  };
}

function prepareNoelViewer(e) {
  const s = document.documentElement;
  ((s.dataset.viewer = "loading"),
    document.addEventListener(
      "DOMContentLoaded",
      async () => {
        const h = document.querySelector(".room-shell");
        h.inert = !0;
        const a = document.getElementById("noel-access");
        try {
          const r = ["globe", "tree", "voice", "letter", "cinema"],
            [w, ...o] = await Promise.all(
              ["hiddenSections", ...r].map((m) => e.get(m)),
            );
          await Promise.all([
            window.noelCharacters?.ready,
            window.noelMusic?.ready,
          ]);
          const u = Array.isArray(w) ? w : [];
          s.dataset.hiddenSections = u.join(" ");
          const N = Object.fromEntries(
            r.map((m, O) => [m, !!o[O] && !u.includes(m)]),
          );
          if (
            ((N.hiddenSections = u),
            window.dispatchEvent(
              new CustomEvent("noel-view-ready", {
                detail: N,
              }),
            ),
            e.published && (await e.get("watermark")))
          ) {
            const m = document.querySelector(".create-gift");
            ((m.href = "index.html"),
              (m.textContent = "DLove"),
              m.classList.add("noel-brand"),
              document.getElementById("room").addEventListener(
                "room-entered",
                () => {
                  document.querySelector("#room header").append(m);
                },
                {
                  once: !0,
                },
              ));
          }
          (a.remove(), (h.inert = !1), (s.dataset.viewer = "ready"));
          if (window.KyniemLoader) window.KyniemLoader.done();
        } catch (r) {
          s.dataset.viewer = "unavailable";
          if (window.KyniemLoader) window.KyniemLoader.done();
          const w = r.body || r.data;
          a.querySelector("h1").textContent = e.published
            ? w?.expired
              ? "Nhà Noel đã hết hạn"
              : w?.paymentRequired
                ? "Nhà Noel đang chờ thanh toán"
                : r.status === 404
                  ? "Không tìm thấy nhà Noel"
                  : r.status === 403
                    ? "Nhà Noel chưa được kích hoạt"
                    : r.code === "UNSUPPORTED_ROOM"
                      ? "Cần phiên bản mới hơn để mở nhà Noel"
                      : "Chưa kết nối được với nhà Noel"
            : "Chưa mở được bản nháp";
          const o = document.createElement("button");
          ((o.textContent = e.published
            ? "Thử lại"
            : e.isUpdate
              ? "Về trang chỉnh sửa"
              : "Về trang tạo nhà"),
            (o.onclick = () =>
              e.published
                ? location.reload()
                : location.replace(
                    e.isUpdate
                      ? "?edit=" + encodeURIComponent(e.id)
                      : "index.html",
                  )),
            a.append(o));
        }
      },
      {
        once: !0,
      },
    ));
}

function createNoelEditDraft(e, s, h, a, r, w) {
  const o = window.NoelAPI,
    u = e.trim().toLowerCase(),
    N = document.documentElement;
  N.dataset.editAccess = "locked";
  let m = "",
    O,
    i,
    b = !1;
  const p = new Map(),
    y = new Map(),
    E = new Map(),
    T = {
      editing: s,
      id: u,
      published: !1,
      isUpdate: !0,
      get record() {
        return O;
      },
      get hasStaleDraft() {
        return b;
      },
      owner: () => m,
      hasPrevious: async () => !1,
      ready: k,
      get: M,
      watch: P,
      save: D,
      clearChanges: K,
    },
    q = () =>
      Object.assign(Error("Phiên đăng nhập đã thay đổi."), {
        status: 401,
      });

  function x(t = m) {
    if (!t || t !== o.userId()) throw q();
  }
  const I = new Promise((t, n) => {
    document.addEventListener("DOMContentLoaded", () => H().then(t, n), {
      once: !0,
    });
  });
  I.catch(() => {});
  async function k() {
    (await I, x());
  }
  async function M(t) {
    return (await k(), p.get(t));
  }

  function P(t, n) {
    return (
      E.set(t, n),
      M(t)
        .then(n)
        .catch(() => {
          N.dataset.draftError = "true";
        })
    );
  }
  async function D(t, n) {
    if (!s || !a.includes(t)) throw Error("Không thể lưu mục này.");
    (await k(), (n = r(t, n, O.config.hiddenSections)));
    const c = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
    (await w(t, n, i + t, c),
      x(),
      y.set(t, c),
      p.set(t, n),
      await E.get(t)?.(n));
  }
  async function K() {
    (await k(),
      !(!s || !y.size) &&
        (await treeAlbumTransaction("readwrite", (t) => {
          let n;
          for (const [c, f] of y) {
            const g = t.get(i + c);
            ((g.onsuccess = () => {
              g.result?.stamp === f && t.delete(i + c);
            }),
              (n = g));
          }
          return n;
        }),
        y.clear()));
  }

  function S(t) {
    const n = t?.config;
    if (
      t?.templateType !== "noelroom" ||
      !/^[a-f0-9]{24}$/i.test(t.configId) ||
      !/^[a-f0-9]{16}$/i.test(t.websiteId) ||
      ![t.websiteId, t.configId].includes(u) ||
      !Number.isSafeInteger(t.editCount) ||
      t.editCount < 0 ||
      !Number.isSafeInteger(n?.revision) ||
      n.revision < 1 ||
      n.configVersion !== 1 ||
      n.sceneVersion !== "attic-1"
    )
      throw Object.assign(Error("Phiên bản của căn nhà chưa được hỗ trợ."), {
        code: "NOELROOM_READER_OUTDATED",
      });
  }
  async function B() {
    const t = o.userId();
    x(t);
    const n = await o.request("/configs/noelroom/" + u, {
      auth: !0,
    });
    (x(t), S(n));
    const c =
      ["edit.v1", o.base, t, n.configId]
        .map((d) => encodeURIComponent(d))
        .join("/") + "/";
    i = c + n.config.revision + "/";
    const f = noelViewFromConfig(structuredClone(n.config));
    (f.wall?.length || (f.wall = null),
      !f.window.lines.length && !f.window.blobs.length && (f.window = null));
    const g = new Map(h.map((d) => [d, f[d] ?? null])),
      l = new Map(),
      v = await treeAlbumTransaction("readonly", (d) => {
        const C = d.getAllKeys(IDBKeyRange.bound(c, c + "￿"));
        for (const A of a) {
          const j = d.get(i + A);
          j.onsuccess = () => {
            const U = j.result;
            U?.stamp &&
              (g.set(A, r(A, U.value, n.config.hiddenSections)),
              l.set(A, U.stamp));
          };
        }
        return C;
      });
    if (
      (x(t),
      g.has("excluded") ||
        g.set("excluded", [
          ...NoelCommerce.exclusionsFor(n.config.hiddenSections),
        ]),
      !s)
    ) {
      const d = NoelCommerce.project(g, new Set(g.get("excluded"))),
        C = noelViewFromConfig(d.config);
      for (const A of h) g.set(A, C[A]);
      g.set("hiddenSections", C.hiddenSections);
    }
    ((b = v.some((d) => !d.startsWith(i))),
      g.forEach((d, C) => p.set(C, d)),
      l.forEach((d, C) => y.set(C, d)),
      (m = t),
      (O = n));
  }
  async function H() {
    const t = document.querySelector(".room-shell");
    t.inert = !0;
    const n = document.createElement("section");
    ((n.id = "nr-edit-access"),
      n.setAttribute("role", "status"),
      document.body.append(n));

    function c(l, v) {
      const d = document.createElement("h1");
      if (((d.textContent = l), n.replaceChildren(d), v)) {
        const C = document.createElement("p");
        ((C.textContent = v), n.append(C));
      }
    }

    function f(l, v, d = !1) {
      return (
        c(l, v),
        new Promise((C) => {
          function A(U, L) {
            const R = document.createElement("button");
            return (
              (R.type = "button"),
              (R.textContent = U),
              (R.onclick = () => C(L)),
              n.append(R),
              R
            );
          }
          d && A(o.userId() ? "Đổi tài khoản" : "Đăng nhập DLove", "login");
          const j = A(d ? "Tải lại" : "Thử lại", "retry");
          d && (j.className = "nr-edit-retry");
        })
      );
    }
    if (!/^(?:[0-9a-f]{16}|[0-9a-f]{24})$/.test(u))
      throw (
        c(
          "Liên kết chỉnh sửa không hợp lệ",
          "Hãy mở lại liên kết chỉnh sửa từ lịch sử đơn hàng.",
        ),
        Error("Mã nhà Noel không hợp lệ.")
      );
    for (c("Đang mở nhà Noel…"), await o.ready; !O; )
      try {
        await B();
      } catch (l) {
        const v = l.status === 401 || l.status === 403,
          d =
            l.status === 401
              ? "Đăng nhập để sửa nhà Noel"
              : l.status === 403
                ? "Tài khoản này không có quyền chỉnh sửa"
                : l.status === 404
                  ? "Không tìm thấy nhà Noel"
                  : l.code === "NOELROOM_READER_OUTDATED"
                    ? "Chưa hỗ trợ phiên bản nhà Noel này"
                    : "Chưa mở được nhà Noel",
          C = v
            ? o.sessionMessage() ||
              "Hãy đăng nhập bằng tài khoản đã tạo căn nhà này."
            : l.status === 404
              ? "Kiểm tra lại liên kết trong lịch sử đơn hàng."
              : l instanceof DOMException
                ? "Hãy cho phép trình duyệt lưu bản nháp trên thiết bị này."
                : "";
        if ((await f(d, C, v)) === "login")
          try {
            (o.userId() && (await o.logout()), await o.ensureLogin());
          } catch {
            continue;
          }
        else if (v) throw (location.reload(), q());
        c("Đang mở nhà Noel…");
      }

    function g() {
      ((N.dataset.editAccess = "locked"),
        (t.inert = !0),
        document.querySelectorAll("video,audio").forEach((l) => l.pause()));
    }
    (o.subscribe(() => {
      o.userId() !== m && (g(), location.reload());
    }),
      window.addEventListener("pagehide", g),
      window.addEventListener("pageshow", (l) => {
        l.persisted && location.reload();
      }),
      n.remove(),
      (t.inert = !1),
      (N.dataset.editAccess = "ready"));
  }
  return T;
}
(() => {
  const e = new URLSearchParams(location.search),
    s = e.has("gift"),
    h = !s && e.has("edit"),
    a = !s && (h ? e.get("xem") !== "1" : window.NoelAPI.creating);
  // Standalone mode: always load viewer/demo data
  document.documentElement.dataset.noel = a ? "edit" : "preview";
  const r = "creator.v1.",
    w = "./music/noel-bgm.mp3",
    o = [
      "wall",
      "tree",
      "globe",
      "window",
      "letter",
      "cinema",
      "voice",
      "character",
      "music",
    ],
    u = [...o, "excluded", "checkout"],
    N = Object.freeze({
      mail: "Bé đưa thư",
      frost: "Tiên băng tuyết",
      deer: "Bé tuần lộc",
      noel: "Chàng Noel",
      snowman: "Chú người tuyết",
      classic: "Chibi gốc",
    });
  async function m(t, n, c, f) {
    const g = (l) =>
      treeAlbumStore(
        "readwrite",
        f
          ? {
              value: l,
              stamp: f,
            }
          : l,
        c,
      );
    try {
      return await g(n);
    } catch (l) {
      if (
        t !== "voice" ||
        !(n?.blob instanceof Blob) ||
        l?.name === "QuotaExceededError"
      )
        throw (
          l ||
          Error("Không thể lưu bản nháp. Kiểm tra quyền lưu trữ trên thiết bị.")
        );
      const { blob: v, ...d } = n;
      return g({ ...d, voiceBytes: await v.arrayBuffer(), voiceType: v.type });
    }
  }

  function O(t, n, c = []) {
    if (t === "voice" && n?.voiceBytes instanceof ArrayBuffer) {
      const { voiceBytes: f, voiceType: g, ...l } = n;
      return {
        ...l,
        blob: new Blob([f], {
          type: g,
        }),
      };
    }
    if (t === "excluded" && Array.isArray(n)) {
      const f = ["intro", "snowman"];
      return [
        ...n.filter((g) => !f.includes(g)),
        ...f.filter((g) => c.includes(g)),
      ];
    }
    return t === "globe" && n?.base
      ? n.photo && n.chibi
        ? {
            photo: n.photo,
            chibi: n.chibi,
          }
        : n.photo || null
      : t !== "character" || !n
        ? n
        : {
            id: Object.hasOwn(N, n.id) ? n.id : "classic",
          };
  }
  if (h) {
    ((window.noelDraft = createNoelEditDraft(e.get("edit"), a, o, u, O, m)),
      (window.noelDraft.characterStyles = N),
      a || window.prepareNoelViewer(window.noelDraft));
    return;
  }
  const i = new Map(),
    b = new Map();
  let p, y;
  const E = (t) =>
    t ? r + "account." + encodeURIComponent(t).replaceAll(".", "%2E") + "." : r;
  async function T(t, n = !1) {
    const c = E(t),
      f = c + "previous.";
    let g = !1,
      l = !1;
    return (
      await treeAlbumTransaction("readwrite", (v) => {
        const d = v.getAllKeys();
        return (
          (d.onsuccess = () => {
            const C = new Set(d.result),
              A = (L) => o.some((R) => C.has(L + R));
            l = A(c);
            const j = n ? f : r;
            if (!A(j)) return;
            g = !0;

            function U(L, R, V) {
              const _ = v.get(R);
              _.onsuccess = () => {
                const z = L === "voice" ? _.result : O(L, _.result);
                z == null ? v.delete(V) : v.put(z, V);
              };
            }
            for (const L of u)
              ((l || n) && U(L, c + L, f + L),
                U(L, j + L, c + L),
                n || v.delete(j + L));
          }),
          d
        );
      }),
      {
        claimed: g,
        previous: l,
      }
    );
  }
  async function q() {
    if (!a || (await I(), !p)) return !1;
    const t = E(p) + "previous.",
      n = await treeAlbumTransaction("readonly", (c) => c.getAllKeys());
    return o.some((c) => n.includes(t + c));
  }
  async function x() {
    if (!a) throw Error("Hãy mở trang tạo nhà để chuyển bản nháp.");
    if ((await I(), !p || !(await T(p, !0)).claimed))
      throw Error("Không tìm thấy bản nháp trước.");
    b.clear();
  }
  async function I() {
    if (s) return;
    const t = window.NoelAPI;
    await t?.ready;
    const n = t?.userId() || "";
    if (y) return (await y, I());
    if (p === n) return;
    if (p) throw Error("Tài khoản đã thay đổi. Hãy tải lại trang để tiếp tục.");
    const c = p === "" && n;
    y = (async () => {
      const f = n && a ? await T(n) : null;
      ((p = n),
        c &&
          f?.previous &&
          !f.claimed &&
          (b.clear(), window.dispatchEvent(new Event("noel-draft-loaded"))));
    })();
    try {
      await y;
    } finally {
      y = null;
    }
  }
  const kyniemId = e.get("id");
  const isKyniemPreview = e.get("preview") === "1";
  const k = s ? window.loadPublishedNoel(e) : null;
  k?.catch(() => {});

  function mapKyniemRecord(raw) {
    const cfg = raw && raw.config ? raw.config : raw || {};
    const nh = cfg.noelHouse || {};
    const lt = cfg.letter || {};
    return noelViewFromConfig({
      bgMusic: cfg.bgMusic || (raw && raw.music) || w,
      character: nh.character || "deer",
      outsideTitle: nh.outsideTitle || cfg.appTitle || "Ngôi nhà Noel",
      insideTitle: nh.insideTitle || "Chào mừng đến góc nhỏ mùa đông",
      wallLines:
        Array.isArray(nh.wallLines) && nh.wallLines.length
          ? nh.wallLines
          : [nh.wallLine1 || "Nguyễn Trí Toán", nh.wallLine2 || "Hà Thị Yên"],
      treePhotos:
        Array.isArray(cfg.sphereImages) && cfg.sphereImages.length
          ? cfg.sphereImages
          : [
              "./tree/01.jpg",
              "./tree/02.jpg",
              "./tree/03.jpg",
              "./tree/04.jpg",
              "./tree/05.jpg",
              "./tree/06.jpg",
              "./tree/07.jpg",
              "./tree/08.jpg",
              "./tree/09.jpg",
              "./tree/10.jpg",
              "./tree/11.jpg",
              "./tree/12.jpg",
              "./tree/13.jpg",
              "./tree/14.jpg",
              "./tree/15.jpg",
            ],
      globePhoto: nh.globePhoto || "./globe-photo.jpg",
      globeChibi: nh.globeChibi || "./globe-chibi.jpg",
      windowWishes:
        Array.isArray(cfg.morphTexts) && cfg.morphTexts.length
          ? cfg.morphTexts
          : ["Giáng sinh an lành ❄️", "Mùa đông ấm áp bên nhau ❤️"],
      windowPhotos:
        Array.isArray(nh.windowPhotos) && nh.windowPhotos.length
          ? nh.windowPhotos
          : [
              "./tree/01.jpg",
              "./tree/02.jpg",
              "./tree/03.jpg",
              "./tree/04.jpg",
              "./tree/05.jpg",
              "./tree/06.jpg",
              "./tree/07.jpg",
              "./tree/08.jpg",
              "./tree/09.jpg",
              "./tree/10.jpg",
              "./tree/11.jpg",
            ],
      snowmanCaption:
        nh.snowmanCaption || "Người tuyết chúc bạn Giáng sinh an lành!",
      letterGreeting: lt.title || nh.letterGreeting || "Gửi em,",
      letterBody:
        lt.text ||
        nh.letterBody ||
        "Cảm ơn em vì đã luôn ở bên anh.\nNoel năm nay, anh chúc em:\n\n- Luôn mạnh khỏe, ăn ngon ngủ đủ\n- Gặp thật nhiều niềm vui và may mắn\n- Mọi dự định đều suôn sẻ, thuận lợi\n- Ít lo nghĩ, lúc nào cũng cười thật tươi\n\nChúc em một mùa Giáng sinh thật ấm áp và hạnh phúc!",
      letterSignature: lt.caption || nh.letterSignature || "Yêu em nhiều ❤️",
      cinemaVideo: nh.cinemaVideo || "",
      cinemaSampleId: nh.cinemaVideo ? "" : "ngu-ngon-v1",
      voiceAudio: nh.voiceAudio || "",
      voiceSampleId: nh.voiceAudio ? "" : "em-nho-anh-qua-v1",
      hiddenSections: Array.isArray(nh.hiddenSections) ? nh.hiddenSections : [],
    });
  }

  async function loadKyniemView() {
    if (isKyniemPreview) {
      try {
        const ls = localStorage.getItem("WOMENDAY_CONFIG");
        if (ls) return mapKyniemRecord(JSON.parse(ls));
      } catch {}
    }
    if (kyniemId) {
      try {
        const res = await fetch(
          "/api/gifts/" + encodeURIComponent(kyniemId.trim()),
        );
        const json = await res.json();
        if (json && json.success && json.data)
          return mapKyniemRecord(json.data);
      } catch {}
    }
    return mapKyniemRecord({});
  }

  let M;
  async function P(t) {
    const n = await treeAlbumStore("readonly", null, E(p) + t);
    return t === "music" ? (n === void 0 ? w : n || null) : O(t, n);
  }
  async function D() {
    return loadKyniemView();
    const t = await Promise.all(o.map(async (f) => [f, await P(f)])),
      n = new Set(await P("excluded")),
      { config: c } = window.NoelCommerce.project(t, n);
    return noelViewFromConfig(c);
  }
  async function K(t) {
    return s
      ? (await k)[t]
      : a
        ? u.includes(t)
          ? P(t)
          : void 0
        : (M || (M = D()), (await M)[t]);
  }
  async function S(t) {
    return (await I(), b.has(t) || b.set(t, K(t)), b.get(t));
  }

  function B(t, n) {
    return (
      i.set(t, n),
      S(t)
        .then(n)
        .catch(() => {
          document.documentElement.dataset.draftError = "true";
        })
    );
  }
  async function H(t, n) {
    if (!a || !u.includes(t)) throw Error("Không thể lưu mục này.");
    (await I(),
      (n = O(t, n)),
      await m(t, t === "music" && n == null ? !1 : n, E(p) + t),
      b.set(t, Promise.resolve(n)),
      await i.get(t)?.(n));
  }
  window.noelDraft = {
    editing: a,
    published: s,
    characterStyles: N,
    get: S,
    watch: B,
    save: H,
    ready: I,
    hasPrevious: q,
    switchPrevious: x,
    owner: () => p || "",
  };
  if (a) {
    document.addEventListener(
      "DOMContentLoaded",
      () => {
        if (window.KyniemLoader) window.KyniemLoader.done();
      },
      { once: !0 },
    );
    function syncAccountButton(user) {
      const btn = document.getElementById("nr-account");
      if (!btn) return;
      const span = btn.querySelector("span");
      if (span) span.textContent = user && user.name ? user.name : "Đăng nhập";
    }
    window.addEventListener("message", (ev) => {
      if (!ev.data) return;
      if (ev.data.type === "NOEL_HOUSE_REQUEST_PUBLISH") {
        const revBtn = document.getElementById("nr-review");
        if (revBtn) revBtn.click();
      } else if (ev.data.type === "NOEL_HOUSE_USER") {
        syncAccountButton(ev.data.user || null);
      }
    });
    document.addEventListener(
      "click",
      (ev) => {
        const logoBtn =
          ev.target && ev.target.closest ? ev.target.closest(".mk-logo") : null;
        if (logoBtn) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (window.top && window.top !== window) {
            window.top.location.href = "/";
          } else {
            location.href = "/";
          }
          return;
        }
        const accBtn =
          ev.target && ev.target.closest
            ? ev.target.closest("#nr-account")
            : null;
        if (accBtn) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: "NOEL_HOUSE_LOGIN" }, "*");
          }
          return;
        }
        const histBtn =
          ev.target && ev.target.closest
            ? ev.target.closest("#nr-history")
            : null;
        if (histBtn) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          if (window.parent && window.parent !== window) {
            window.parent.postMessage({ type: "NOEL_HOUSE_HISTORY" }, "*");
          }
        }
      },
      true,
    );

    async function serializeMedia(val) {
      if (!val) return "";
      if (typeof val === "string") return val;
      if (val.url) return val.url;
      if (val instanceof Blob) {
        try {
          await y;
        } finally {
          y = null;
        }
      }
      const kyniemId = e.get("id");
      const isKyniemPreview = e.get("preview") === "1";
      const k = s ? window.loadPublishedNoel(e) : null;
      k?.catch(() => {});

      function mapKyniemRecord(raw) {
        const cfg = raw && raw.config ? raw.config : raw || {};
        const nh = cfg.noelHouse || {};
        const lt = cfg.letter || {};
        return noelViewFromConfig({
          bgMusic: cfg.bgMusic || (raw && raw.music) || w,
          character: nh.character || "deer",
          outsideTitle: nh.outsideTitle || cfg.appTitle || "Ngôi nhà Noel",
          insideTitle: nh.insideTitle || "Chào mừng đến góc nhỏ mùa đông",
          wallLines:
            Array.isArray(nh.wallLines) && nh.wallLines.length
              ? nh.wallLines
              : [
                  nh.wallLine1 || "Nguyễn Trí Toán",
                  nh.wallLine2 || "Hà Thị Yên",
                ],
          treePhotos:
            Array.isArray(cfg.sphereImages) && cfg.sphereImages.length
              ? cfg.sphereImages
              : [
                  "./tree/01.jpg",
                  "./tree/02.jpg",
                  "./tree/03.jpg",
                  "./tree/04.jpg",
                  "./tree/05.jpg",
                  "./tree/06.jpg",
                  "./tree/07.jpg",
                  "./tree/08.jpg",
                  "./tree/09.jpg",
                  "./tree/10.jpg",
                  "./tree/11.jpg",
                  "./tree/12.jpg",
                  "./tree/13.jpg",
                  "./tree/14.jpg",
                  "./tree/15.jpg",
                ],
          globePhoto: nh.globePhoto || "./globe-photo.jpg",
          globeChibi: nh.globeChibi || "./globe-chibi.jpg",
          windowWishes:
            Array.isArray(cfg.morphTexts) && cfg.morphTexts.length
              ? cfg.morphTexts
              : ["Giáng sinh an lành ❄️", "Mùa đông ấm áp bên nhau ❤️"],
          windowPhotos:
            Array.isArray(nh.windowPhotos) && nh.windowPhotos.length
              ? nh.windowPhotos
              : [
                  "./tree/01.jpg",
                  "./tree/02.jpg",
                  "./tree/03.jpg",
                  "./tree/04.jpg",
                  "./tree/05.jpg",
                  "./tree/06.jpg",
                  "./tree/07.jpg",
                  "./tree/08.jpg",
                  "./tree/09.jpg",
                  "./tree/10.jpg",
                  "./tree/11.jpg",
                ],
          snowmanCaption:
            nh.snowmanCaption || "Người tuyết chúc bạn Giáng sinh an lành!",
          letterGreeting: lt.title || nh.letterGreeting || "Gửi em,",
          letterBody:
            lt.text ||
            nh.letterBody ||
            "Cảm ơn em vì đã luôn ở bên anh.\nNoel năm nay, anh chúc em:\n\n- Luôn mạnh khỏe, ăn ngon ngủ đủ\n- Gặp thật nhiều niềm vui và may mắn\n- Mọi dự định đều suôn sẻ, thuận lợi\n- Ít lo nghĩ, lúc nào cũng cười thật tươi\n\nChúc em một mùa Giáng sinh thật ấm áp và hạnh phúc!",
          letterSignature:
            lt.caption || nh.letterSignature || "Yêu em nhiều ❤️",
          cinemaVideo: nh.cinemaVideo || "",
          cinemaSampleId: nh.cinemaVideo ? "" : "ngu-ngon-v1",
          voiceAudio: nh.voiceAudio || "",
          voiceSampleId: nh.voiceAudio ? "" : "em-nho-anh-qua-v1",
          hiddenSections: Array.isArray(nh.hiddenSections)
            ? nh.hiddenSections
            : [],
        });
      }
      return "";
    }

    document.addEventListener(
      "click",
      async (ev) => {
        const btn =
          ev.target && ev.target.closest
            ? ev.target.closest("#nr-review")
            : null;
        if (!btn) return;
        ev.preventDefault();
        ev.stopImmediatePropagation();
        btn.disabled = true;
        const prevHtml = btn.innerHTML;
        btn.innerHTML = "<span><b>Đang xuất...</b></span>";
        try {
          const [
            wall,
            tree,
            globe,
            win,
            letter,
            cinema,
            voice,
            character,
            music,
            excluded,
          ] = await Promise.all([
            S("wall"),
            S("tree"),
            S("globe"),
            S("window"),
            S("letter"),
            S("cinema"),
            S("voice"),
            S("character"),
            S("music"),
            S("excluded"),
          ]);
          const rawTree = tree && Array.isArray(tree.blobs) ? tree.blobs : [];
          const sphereImages = (
            await Promise.all(rawTree.map(serializeMedia))
          ).filter(Boolean);
          const rawWin = win && Array.isArray(win.blobs) ? win.blobs : [];
          const windowPhotos = (
            await Promise.all(rawWin.map(serializeMedia))
          ).filter(Boolean);
          const globePhoto = await serializeMedia(
            globe && globe.photo ? globe.photo : globe,
          );
          const globeChibi =
            globe && globe.chibi ? await serializeMedia(globe.chibi) : "";
          const cinemaVideo = cinema
            ? await serializeMedia(cinema.blob || cinema.url || cinema)
            : "";
          const voiceAudio = voice
            ? await serializeMedia(voice.blob || voice.url || voice)
            : "";

          const payload = {
            templateId: "noel-house",
            templateName: "Nhà Noel · Ngôi Nhà Giáng Sinh",
            theme: "noel",
            appTitle: "Ngôi nhà Noel · Góc nhỏ mùa đông",
            sphereImages: sphereImages.length ? sphereImages : undefined,
            morphTexts:
              win && Array.isArray(win.lines) && win.lines.length
                ? win.lines
                : ["Giáng sinh an lành ❄️"],
            letter: letter
              ? {
                  title: letter.greeting || "Gửi bạn,",
                  text: letter.body || "",
                  caption: letter.signature || "Thương nhiều ♥",
                }
              : undefined,
            bgMusic:
              typeof music === "string"
                ? music
                : music && music.url
                  ? music.url
                  : w,
            noelHouse: {
              wallLines:
                Array.isArray(wall) && wall.length
                  ? wall
                  : ["Tên của bạn", "Tên người ấy"],
              character: character && character.id ? character.id : "deer",
              globePhoto: globePhoto || "./demo/img-mxrfikhj-fefa76d2.webp",
              globeChibi,
              windowPhotos,
              cinemaVideo,
              voiceAudio,
              hiddenSections: Array.isArray(excluded) ? excluded : [],
            },
          };
          if (window.parent && window.parent !== window) {
            window.parent.postMessage(
              { type: "NOEL_HOUSE_PUBLISH", payload },
              "*",
            );
          } else {
            localStorage.setItem("WOMENDAY_CONFIG", JSON.stringify(payload));
            location.href = "./index.html?preview=1";
          }
        } finally {
          btn.disabled = false;
          btn.innerHTML = prevHtml;
        }
      },
      true,
    );
  } else {
    window.prepareNoelViewer(window.noelDraft);
  }
})();
