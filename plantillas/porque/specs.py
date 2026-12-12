"""Guiones y escenas de la serie «¿Por qué pasa…?» (estilo explainer, vídeos 34–63).
Cada vídeo: 7 partes de guion (g gancho, r respuesta, e explicación, b1 bucle, d dato, b2 bucle-pregunta, t consejo)
+ «Sígueme si quieres más porqués.» + «Y compártelo con quien <who>, y dile que» (vuelve al gancho).
Escenas: una por parte. Elementos con k = palabra (dentro de esa parte) en la que aparecen.
Lo usa plantillas/porque/lote.py."""

def S(bg=None, hero="point", hx=300, hx2=None, friend=None, els=(), zoom=None):
    return dict(bg=bg, hero=hero, hx=hx, hx2=hx2, friend=friend, els=list(els), zoom=zoom)
def P(e, x, y, s=1.0, k=None, anim=None):
    return dict(k="prop", e=e, x=x, y=y, s=s, kw=k, anim=anim)
def Cd(text, k=None, y=650, bg="white", size=56, w=880, rot=-2, x=540, stamp=False):
    return dict(k="card", text=text, kw=k, y=y, bgc=bg, size=size, w=w, rot=rot, x=x, stamp=stamp)
def Bb(text, k=None, x=430, y=860, tx=330, ty=1040, think=True, size=56):
    return dict(k="bubble", text=text, kw=k, x=x, y=y, tx=tx, ty=ty, think=think, size=size)
def Big(text, k=None, x=540, y=1150, size=200, color="yellow", rot=-4):
    return dict(k="big", text=text, kw=k, x=x, y=y, size=size, color=color, rot=rot)
def Cmp(l, r, win="l", k=None, k2=None, y=1180):
    return dict(k="compare", l=dict(e=l[0], label=l[1]), r=dict(e=r[0], label=r[1]), win=win, kw=k, kw2=k2, y=y)
def Ar(x1, y1, x2, y2, k=None, color="#ffffff"):
    return dict(k="arrow", x1=x1, y1=y1, x2=x2, y2=y2, kw=k, color=color)

# --- recursos extra (proyecto/src/videos/tanda6/extras.tsx)
Y, R, G, BL, PK, GR, W_ = "#ffd23f", "#ef3e4a", "#2fc58a", "#2f6fe0", "#f0388f", "#8a8fa0", "#ffffff"
def I(label=None, v=None, color=None, k=None, e=None, part=None):
    return dict(label=label, v=v, color=color, kw=k, e=e, part=part)
def Sp(items, y=1150, title=None, k=None):          # «adónde va el dinero»: barra repartida en tramos
    return dict(k="split", items=items, y=y, title=title, kw=k)
def Sec(items, y=1150, title=None, shell="#ff8a3d", k=None):  # corte por dentro: capas
    return dict(k="section", items=items, y=y, title=title, shell=shell, kw=k)
def Bd(view, items, x=540, y=1180, s=1.0, k=None):  # anatomía: head / hand / leg / gut
    return dict(k="body", view=view, items=items, x=x, y=y, s=s, kw=k)
def Hd(title, frm, to, bar, items=(), y=1000, k=None):  # interfaz de videojuego pixel
    return dict(k="hud", title=title, frm=frm, to=to, bar=bar, items=list(items), y=y, kw=k)

B1 = "Pero hay algo más curioso."
V = []
def add(n, slug, comp, bg, who, g, r, e, b1, d, b2, t, sc, **kw):
    V.append(dict(n=n, slug=slug, comp=comp, bg=bg, who=who, parts=dict(g=g, r=r, e=e, b1=b1, d=d, b2=b2, t=t), sc=sc, **kw))

# ---------------------------------------------------------------- COMPRAS Y DINERO
add(34, "por-que-la-leche-esta-al-fondo", "Leche", "store", "siempre sale del súper con el carro lleno",
    "¿Por qué la leche siempre está al fondo del súper?",
    "No es casualidad. Es una estrategia.",
    "La leche es de lo que más se compra. Si está al fondo, tienes que cruzar toda la tienda… y por el camino lo ves todo.",
    "Pero hay algo más.",
    "La cámara de frío suele estar en el almacén, justo detrás. Así reponerla es más fácil.",
    "¿Y qué pasa por el camino?",
    "Que entras a por leche… y sales con el carro lleno. Haz una lista y no te desvíes.",
    dict(g=S(els=[P("🥛", 640, 900, 0.9, anim="float"), Bb("¿Y la *leche*? 😩", k="fondo")]),
         r=S("dark", "idle", 540, els=[Cd("No es casualidad: es *ESTRATEGIA* 🧠", k="estrategia", y=700)]),
         e=S(hero="walk", hx=180, hx2=480, els=[Cd("🥛 De lo *MÁS COMPRADO*", k="leche", bg="yellow"), P("🍫", 800, 1250, 0.8, k="cruzar"), P("🍪", 920, 1480, 0.8, k="tienda"), P("🥤", 700, 1520, 0.8, k="camino"), P("🧀", 860, 1000, 0.7, k="todo")]),
         d=S("blue", "none", els=[P("🧊", 540, 1180, 1.8, anim="float"), Cd("❄️ La cámara de frío está *DETRÁS*", k="cámara", y=700), Ar(160, 1520, 920, 1520, k="detrás")]),
         b2=S("dark", "think", 380, els=[P("🛒", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="happy", els=[P("🛒", 790, 1560, 1.5, k="carro"), Cd("✅ Haz *LISTA* y no te desvíes", k="lista", bg="green")])))

add(35, "por-que-el-super-huele-a-pan", "Pan", "store", "va a comprar con hambre",
    "¿Por qué al entrar al súper huele a pan recién hecho?",
    "Porque ese olor está ahí para que compres más.",
    "El olor a pan despierta el hambre. Y con hambre, tu cerebro mete más cosas en el carro.",
    B1,
    "Muchos supermercados tienen el horno a la vista, cerca de la entrada, para que el olor te reciba nada más llegar.",
    "¿Y cómo te libras?",
    "Muy fácil: nunca vayas a comprar con hambre.",
    dict(g=S(els=[P("🥖", 760, 1050, 1.2, anim="float"), P("🥐", 900, 1300, 0.9, anim="float"), Bb("Mmm… 😍", k="huele")]),
         r=S("darkred", "idle", 540, els=[Cd("Ese olor = *MÁS COMPRAS* 🛒", k="compres", y=700)]),
         e=S(hero="shock", els=[Cd("👃 Olor → 🤤 *HAMBRE*", k="hambre", bg="yellow"), P("🛒", 780, 1560, 1.3, k="carro"), P("🍕", 700, 1150, 0.7, k="cosas", anim="fall"), P("🍩", 850, 1150, 0.7, k="carro", anim="fall"), P("🍟", 960, 1250, 0.7, k="carro", anim="fall")]),
         d=S("blue", "none", els=[P("🔥", 540, 1150, 1.8, anim="pulse"), Cd("🥖 El horno, *junto a la entrada*", k="horno", y=700), Ar(540, 1350, 540, 1600, k="entrada")]),
         b2=S("darkgreen", "think", 380, els=[P("🥖", 800, 1250, 1.1, anim="shake")]),
         t=S(hero="happy", els=[P("🍎", 780, 1250, 1.1, k="hambre", anim="float"), Cd("✅ *COME ANTES* de ir al súper", k="nunca", bg="green")])))

add(36, "por-que-las-chuches-estan-en-la-caja", "Chuches", "store", "siempre cae en la caja",
    "¿Por qué las chuches siempre están junto a la caja?",
    "Porque es el sitio donde más compras sin pensar.",
    "En la cola esperas, te aburres… y las tienes al alcance de la mano. Es la compra por impulso.",
    "Pero hay algo más.",
    "Muchas están justo a la altura de los ojos de los niños. Para que las pidan mientras esperas.",
    "¿Y el resultado?",
    "Algo que no estaba en tu lista. Mira tu ticket y verás.",
    dict(g=S(els=[P("🍬", 720, 1250, 0.9, anim="float"), P("🍭", 860, 1150, 0.9, anim="float"), P("🍫", 960, 1350, 0.8, anim="float"), Bb("¿Otra vez *chuches*?", k="caja")]),
         r=S("dark", "idle", 540, els=[Cd("Aquí compras *SIN PENSAR* 🤯", k="pensar", y=700)]),
         e=S(hero="idle", els=[P("⏳", 800, 1000, 1.0, k="esperas", anim="spin"), P("🥱", 860, 1300, 0.9, k="aburres"), Cd("⚡ COMPRA POR *IMPULSO*", k="impulso", bg="yellow")]),
         d=S(hero="point", friend=None, els=[P("🧒", 760, 1500, 1.4, k="niños"), P("🍭", 760, 1180, 1.0, k="ojos", anim="float"), Cd("👀 A la altura de *LOS NIÑOS*", k="altura")]),
         b2=S("dark", "think", 380, els=[P("🧾", 800, 1250, 1.2, anim="float")]),
         t=S(hero="shock", els=[P("🧾", 780, 1250, 1.3, k="ticket"), Cd("🧾 *Mira tu ticket*", k="ticket", bg="green")])))

add(37, "por-que-lo-caro-esta-a-la-altura-de-tus-ojos", "Altura", "store", "hace la compra en casa",
    "¿Por qué lo más caro del súper está a la altura de tus ojos?",
    "Porque es lo primero que miras… y lo que más se vende.",
    "En las tiendas lo saben: lo que está a la altura de los ojos, se compra. Por eso hay marcas que pagan por estar ahí.",
    "Pero hay algo más.",
    "Lo más barato suele estar abajo del todo, donde casi nadie se agacha a mirar.",
    "¿Y el truco?",
    "Antes de coger nada, mira arriba y abajo. Ahí suele estar lo más barato.",
    dict(g=S(els=[P("💎", 760, 1100, 1.1, anim="pulse"), Bb("¿Y este *precio*? 😳", k="caro")]),
         r=S("dark", "idle", 540, els=[Cd("👀 Lo primero que *MIRAS*", k="miras", y=700)]),
         e=S(hero="point", els=[Cd("👀 Altura de ojos = *SE COMPRA*", k="compra", bg="yellow"), P("💰", 800, 1150, 1.1, k="marcas", anim="float"), P("🏷️", 920, 1400, 0.8, k="pagan")]),
         d=S("blue", "none", els=[Cmp(("⬆️", "ARRIBA: CARO"), ("⬇️", "ABAJO: BARATO"), win="r", k="barato", k2="agacha")]),
         b2=S("darkgreen", "think", 380, els=[P("🔍", 800, 1250, 1.2, anim="float")]),
         t=S(hero="happy", els=[Ar(820, 1300, 820, 900, k="arriba", color="#2fc58a"), Ar(900, 1100, 900, 1550, k="abajo", color="#2fc58a"), Cd("✅ Mira *ARRIBA* y *ABAJO*", k="mira", bg="green")])))

add(38, "por-que-las-palomitas-del-cine-son-caras", "Palomitas", "cinema", "se gasta un dineral en el cine",
    "¿Por qué las palomitas del cine son tan caras?",
    "Porque el cine casi no gana con tu entrada.",
    "Gran parte de lo que pagas por la entrada se lo lleva la distribuidora de la película. Sobre todo en los estrenos.",
    B1,
    "Hacer palomitas cuesta muy poco: maíz, aceite y sal. Por eso el bar es donde el cine gana de verdad.",
    "¿Entonces?",
    "Cuando compras palomitas… estás pagando el cine.",
    dict(g=S(els=[P("🍿", 780, 1450, 1.3, anim="float"), Bb("¿*12 €* por esto? 😱", k="caras")]),
         r=S("darkred", "idle", 540, els=[Cd("🎟️ La entrada *casi no da dinero*", k="entrada", y=700)]),
         e=S("blue", "none", els=[P("🎟️", 540, 1000, 1.6, k="entrada"), Ar(560, 1180, 820, 1420, k="lleva", color="#ffd23f"), P("🎬", 840, 1520, 1.2, k="distribuidora"), Cd("La *DISTRIBUIDORA* se lleva gran parte", k="distribuidora", y=650, size=50)]),
         d=S("blue", "none", els=[P("🌽", 260, 1150, 1.0, k="maíz"), P("🫗", 540, 1150, 1.0, k="aceite"), P("🧂", 820, 1150, 1.0, k="sal"), Cd("Coste: *casi nada* 🤏", k="poco", y=700), Cd("💰 El bar = *EL NEGOCIO*", k="bar", y=1500, bg="yellow")]),
         b2=S("dark", "think", 380, els=[P("🍿", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="happy", els=[P("🍿", 800, 1450, 1.4), Cd("🍿 Palomitas = *PAGAS EL CINE*", k="pagando", bg="green")])))

add(39, "por-que-hay-menus-sin-el-simbolo-del-euro", "Menu", "restaurant", "siempre paga la cena",
    "¿Por qué algunos restaurantes ponen los precios sin el símbolo del euro?",
    "Porque así gastas más sin darte cuenta.",
    "El símbolo del dinero te recuerda que estás pagando. Sin él, el precio parece solo un número.",
    "Pero hay algo más.",
    "En un estudio de la Universidad de Cornell, la gente gastó más con precios sin símbolo que con el símbolo del dólar.",
    "¿Y qué más hacen?",
    "Quitar los céntimos. Si en la carta ves un doce a secas… es psicología.",
    dict(g=S(els=[Cd("📜 CARTA · Pasta *12* · Pizza *14*", k="precios", y=650, size=52), Bb("¿Y el *€*? 🤔", k="euro")]),
         r=S("dark", "idle", 540, els=[Cd("💸 Gastas *MÁS* sin notarlo", k="gastas", y=700)]),
         e=S("blue", "none", els=[Cmp(("💶", "12,00 €"), ("🔢", "12"), win="r", k="símbolo", k2="número")]),
         d=S("blue", "none", els=[Cd("📋 ESTUDIO REAL · *Cornell*", k="estudio", y=640), Cmp(("💵", "CON $"), ("🔢", "SIN SÍMBOLO"), win="r", k="gastó", k2="dólar", y=1200)]),
         b2=S("darkred", "think", 380, els=[P("📜", 800, 1250, 1.2, anim="float")]),
         t=S(hero="point", els=[Big("12", k="doce", x=800, y=1350, size=300), Cd("🧠 Sin céntimos = *PSICOLOGÍA*", k="psicología", bg="green")])))

add(40, "por-que-los-casinos-no-tienen-relojes", "Casino", "casino", "siempre dice «una más y nos vamos»",
    "¿Por qué los casinos no tienen relojes ni ventanas?",
    "Para que pierdas la noción del tiempo.",
    "Sin ver si es de día o de noche, y sin un reloj a la vista, no sabes cuántas horas llevas jugando.",
    "Pero hay algo más.",
    "Las luces y los sonidos de las máquinas están pensados para que sientas que estás a punto de ganar.",
    "¿Y quién gana al final?",
    "Siempre la casa. Por eso no quieren que mires la hora.",
    dict(g=S(els=[P("🕐", 760, 900, 1.0, k="relojes"), P("🪟", 900, 1150, 0.9, k="ventanas"), Big("✗", k="relojes", x=760, y=960, size=260, color="red", rot=0), Big("✗", k="ventanas", x=900, y=1210, size=220, color="red", rot=0)]),
         r=S("dark", "idle", 540, els=[P("⏳", 820, 1150, 1.2, anim="spin"), Cd("⏰ Pierdes la *NOCIÓN DEL TIEMPO*", k="tiempo", y=700, size=52)]),
         e=S(hero="idle", els=[P("☀️", 700, 1000, 0.9, k="día"), P("🌙", 900, 1000, 0.9, k="noche"), Cd("¿Cuántas *horas* llevas? 🤷", k="horas", bg="yellow")]),
         d=S(hero="shock", els=[P("🎰", 800, 1400, 1.4, anim="shake"), P("✨", 700, 1100, 0.8, k="luces", anim="pulse"), P("🔊", 920, 1100, 0.8, k="sonidos", anim="pulse"), Cd("🎰 «¡*Casi* ganas!»", k="ganar", bg="yellow")]),
         b2=S("dark", "think", 380, els=[P("🏆", 800, 1250, 1.2, anim="float")]),
         t=S(hero="sad", els=[P("🏦", 800, 1450, 1.4, k="casa"), Cd("🏠 Siempre gana *LA CASA*", k="casa", bg="red")])))

add(41, "por-que-las-ofertas-son-solo-hoy", "SoloHoy", "store", "compra todo lo que está en oferta",
    "¿Por qué todas las ofertas son «solo hoy»?",
    "Porque la prisa te hace decidir sin pensar.",
    "Cuando algo se va a acabar, tu cerebro siente que lo pierde. Y por miedo a perderlo… compras.",
    B1,
    "Ese miedo a perder pesa más que las ganas de ganar. Se llama aversión a la pérdida.",
    "¿Y la oferta?",
    "A menudo vuelve la semana siguiente. Espera un día antes de comprar.",
    dict(g=S(hero="shock", els=[Cd("🔥 ¡SOLO *HOY*! -50 %", k="ofertas", y=650, bg="red", size=64), P("⏰", 800, 1250, 1.2, k="hoy", anim="shake")]),
         r=S("darkred", "idle", 540, els=[Cd("⏱️ Prisa = decides *SIN PENSAR*", k="pensar", y=700)]),
         e=S("blue", "none", els=[P("🧠", 540, 1150, 1.7, k="cerebro", anim="pulse"), Cd("😱 Miedo a *PERDERLO*", k="miedo", y=700), P("🛒", 820, 1550, 1.0, k="compras")]),
         d=S("blue", "none", els=[Cmp(("😩", "PERDER"), ("😊", "GANAR"), win="l", k="perder", k2="pesa"), Cd("AVERSIÓN A LA *PÉRDIDA*", k="aversión", y=1650, bg="yellow", size=50)]),
         b2=S("dark", "think", 380, els=[P("🏷️", 800, 1250, 1.2, anim="float")]),
         t=S(hero="point", els=[P("📅", 800, 1300, 1.3, k="semana"), Cd("✅ *ESPERA UN DÍA* antes de comprar", k="espera", bg="green", size=52)])))

add(42, "por-que-te-regalan-la-prueba-gratis", "Prueba", "house", "paga aplicaciones que no usa",
    "¿Por qué tantas aplicaciones te regalan la prueba gratis?",
    "Porque cuentan con que se te olvide cancelar.",
    "Te piden la tarjeta al empezar. Pasan los días, te olvidas… y empiezan a cobrarte cada mes.",
    "Pero hay algo más.",
    "Cuando algo ya es tuyo, te cuesta mucho más dejarlo. Se llama efecto dotación.",
    "¿Y cómo lo evitas?",
    "Pon una alarma el día antes de que acabe la prueba.",
    dict(g=S(hero="happy", els=[P("📱", 800, 1150, 1.2, anim="float"), Cd("🎁 ¡*GRATIS* 7 días!", k="gratis", y=650, bg="yellow", size=62)]),
         r=S("dark", "idle", 540, els=[Cd("🙈 Cuentan con que *SE TE OLVIDE*", k="olvide", y=700, size=52)]),
         e=S(hero="idle", els=[P("💳", 760, 1000, 1.0, k="tarjeta"), P("📅", 900, 1200, 0.9, k="días", anim="spin"), Cd("💸 −9,99 € *CADA MES*", k="cobrarte", bg="red")]),
         d=S("blue", "none", els=[P("🧸", 540, 1150, 1.8, k="tuyo", anim="float"), Cd("EFECTO *DOTACIÓN*", k="dotación", y=700, bg="yellow")]),
         b2=S("darkgreen", "think", 380, els=[P("💡", 800, 1250, 1.2, anim="pulse")]),
         t=S(hero="happy", els=[P("⏰", 800, 1150, 1.3, k="alarma", anim="shake"), Cd("✅ *ALARMA* el día antes", k="alarma", bg="green")])))

# ---------------------------------------------------------------- TU CEREBRO
add(43, "por-que-una-cancion-se-te-queda-pegada", "Cancion", "street", "no para de cantar la misma canción",
    "¿Por qué una canción se te queda pegada todo el día?",
    "Porque tu cerebro no la ha terminado.",
    "Normalmente se repite solo un trozo, como el estribillo. Y lo que queda a medias, el cerebro lo pone una y otra vez.",
    B1,
    "Según un estudio, las que más se pegan son rápidas y fáciles de cantar, pero con algún giro inesperado.",
    "¿Y cómo te la quitas?",
    "Escúchala entera hasta el final. O masca chicle.",
    dict(g=S(hero="walk", hx=200, hx2=420, els=[P("🎵", 520, 900, 0.8, anim="float"), P("🎶", 700, 1000, 0.9, anim="float"), P("🎵", 860, 880, 0.8, anim="float")]),
         r=S("dark", "idle", 540, els=[Cd("🧠 Tu cerebro *NO LA HA TERMINADO*", k="terminado", y=700, size=50)]),
         e=S("blue", "none", els=[P("🔁", 540, 1150, 1.8, k="repite", anim="spin"), Cd("🎤 Solo el *ESTRIBILLO*", k="estribillo", y=700), Cd("A medias = *SE REPITE*", k="medias", y=1550, bg="yellow")]),
         d=S("blue", "none", els=[Cd("📋 ESTUDIO REAL", k="estudio", y=640), P("⚡", 270, 1150, 1.0, k="rápidas"), P("🎤", 540, 1150, 1.0, k="fáciles"), P("🌀", 810, 1150, 1.0, k="giro", anim="spin"), Cd("Rápida + fácil + *GIRO RARO*", k="inesperado", y=1500, bg="yellow", size=50)]),
         b2=S("dark", "think", 380, els=[P("🎧", 800, 1250, 1.2, anim="float")]),
         t=S(hero="happy", els=[P("🎧", 780, 1050, 1.1, k="escúchala"), P("🍬", 900, 1350, 1.0, k="chicle"), Cd("✅ Escúchala *ENTERA* o masca *CHICLE*", k="entera", bg="green", size=50)])))

add(44, "por-que-no-puedes-hacerte-cosquillas", "Cosquillas", "house", "tiene más cosquillas",
    "¿Por qué no puedes hacerte cosquillas a ti mismo?",
    "Porque tu cerebro sabe lo que vas a hacer.",
    "Antes de moverte, el cerebro predice lo que vas a sentir. Y si no hay sorpresa, no hay cosquillas.",
    B1,
    "En un experimento, cuando un robot retrasaba un poquito tu propio movimiento… las cosquillas volvían.",
    "¿Entonces?",
    "Las cosquillas solo funcionan si no te las esperas.",
    dict(g=S(hero="think", els=[P("🤚", 760, 1150, 1.1, anim="shake"), Bb("Nada… 😐", k="mismo")]),
         r=S("dark", "idle", 540, els=[P("🧠", 820, 1200, 1.2, anim="pulse"), Cd("🧠 Tu cerebro *YA LO SABE*", k="sabe", y=700)]),
         e=S("blue", "none", els=[P("🔮", 540, 1150, 1.7, k="predice", anim="float"), Cd("🔮 Predice lo que *VAS A SENTIR*", k="predice", y=700, size=52), Cd("Sin sorpresa = *SIN COSQUILLAS*", k="sorpresa", y=1550, bg="yellow", size=50)]),
         d=S("blue", "none", els=[Cd("🧪 EXPERIMENTO REAL", k="experimento", y=640), P("🤖", 540, 1150, 1.7, k="robot", anim="shake"), Cd("⏱️ Con retraso… *¡JA, JA!* 😂", k="volvían", y=1550, bg="yellow")]),
         b2=S("dark", "think", 380, els=[P("🤔", 800, 1250, 1.2)]),
         t=S(hero="happy", friend=dict(pose="shock", x=660), hx=280, els=[Cd("😂 Solo si *NO TE LO ESPERAS*", k="esperas", bg="green")])))

add(45, "por-que-ves-caras-en-las-cosas", "Caras", "house", "ve caras en todas partes",
    "¿Por qué ves caras en los enchufes, en las nubes y hasta en las tostadas?",
    "Porque tu cerebro está programado para buscar caras.",
    "Dos puntos y una raya debajo… y él ya ve ojos y boca. Se llama pareidolia.",
    B1,
    "Se cree que, para sobrevivir, era mejor confundir una sombra con una cara… que no ver a alguien que te acechaba.",
    "¿Y lo mejor?",
    "Que una vez que la ves… ya no puedes dejar de verla.",
    dict(g=S(hero="shock", els=[P("🔌", 760, 900, 0.9, k="enchufes"), P("☁️", 900, 1150, 0.9, k="nubes", anim="float"), P("🍞", 760, 1400, 0.9, k="tostadas")]),
         r=S("dark", "idle", 540, els=[P("🧠", 820, 1200, 1.2, anim="pulse"), Cd("🧠 Programado para *BUSCAR CARAS*", k="caras", y=700, size=52)]),
         e=S("blue", "none", els=[Big("• •", k="puntos", y=1050, size=260, color="white", rot=0), Big("—", k="raya", y=1250, size=240, color="white", rot=0), Big("🙂", k="boca", x=540, y=1500, size=150, rot=0), Cd("PAREIDOLIA", k="pareidolia", y=700, bg="yellow", size=64)]),
         d=S("darkred", "none", els=[P("🌳", 300, 1350, 1.4), P("👀", 760, 1150, 1.1, k="cara", anim="pulse"), Cd("Mejor *ASUSTARSE DE MÁS* 😱", k="sobrevivir", y=700, size=52)]),
         b2=S("dark", "think", 380, els=[P("🔌", 800, 1250, 1.2, anim="float")]),
         t=S(hero="happy", els=[P("🔌", 800, 1200, 1.4, k="ves", anim="pulse"), Cd("👀 Ya *NO PUEDES DEJAR* de verla", k="dejar", bg="green", size=52)])))

add(46, "por-que-recuerdas-lo-vergonzoso", "Verguenza", "bedroom", "no para de darle vueltas a todo",
    "¿Por qué te acuerdas de algo vergonzoso de hace diez años?",
    "Porque las emociones fuertes graban más los recuerdos.",
    "Cuando pasas vergüenza, tu cerebro lo marca como importante. Y lo importante, se guarda mejor.",
    B1,
    "Seguramente los demás ni se acuerdan. Creemos que la gente se fija en nosotros mucho más de lo que lo hace. Se llama efecto foco.",
    "¿Y qué haces con eso?",
    "La próxima vez que te venga, recuerda: nadie más lo está pensando.",
    dict(g=S(hero="lie", hx=760, els=[Bb("¿Por qué dije eso… *en 2014*? 😫", k="vergonzoso", x=520, y=760, tx=640, ty=1000)]),
         r=S("dark", "idle", 540, els=[Cd("💥 Emoción fuerte = *RECUERDO FUERTE*", k="emociones", y=700, size=50)]),
         e=S("blue", "none", els=[P("😳", 540, 1150, 1.7, k="vergüenza"), Cd("⭐ Marcado como *IMPORTANTE*", k="importante", y=700, size=52), P("💾", 820, 1500, 1.0, k="guarda")]),
         d=S("dark", "point", 300, els=[P("🔦", 800, 1100, 1.2, k="fija", anim="float"), Cd("EFECTO *FOCO* 🔦", k="foco", y=700, bg="yellow"), Cd("Los demás: *ni se acuerdan*", k="acuerdan", y=1550, size=50)]),
         b2=S("dark", "think", 380, els=[P("🤔", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[Cd("😌 Nadie más *LO ESTÁ PENSANDO*", k="nadie", bg="green", size=52)])))

add(47, "por-que-el-tiempo-pasa-mas-rapido-de-mayor", "Tiempo", "house", "dice que el año se le ha pasado volando",
    "¿Por qué el tiempo pasa más rápido cuando te haces mayor?",
    "Porque vives menos cosas nuevas.",
    "De pequeño todo era nuevo, y el cerebro lo guardaba todo. De mayor, los días se parecen… y se guardan menos recuerdos.",
    B1,
    "Un año, para un niño de cinco, es una quinta parte de su vida. Para alguien de cincuenta, solo una de cincuenta.",
    "¿Y cómo lo frenas?",
    "Haz cosas nuevas. Cuantos más recuerdos, más largo parece el año.",
    dict(g=S(hero="shock", els=[P("📅", 780, 1100, 1.2, anim="spin"), Bb("¿*Ya* es diciembre? 😱", k="rápido")]),
         r=S("dark", "idle", 540, els=[Cd("✨ Menos *COSAS NUEVAS*", k="nuevas", y=700)]),
         e=S("blue", "none", els=[Cmp(("🧒", "TODO NUEVO"), ("🧑‍💼", "TODO IGUAL"), win="l", k="pequeño", k2="mayor")]),
         d=S("blue", "none", els=[Cmp(("🧒", "1 DE 5"), ("👴", "1 DE 50"), win="l", k="niño", k2="cincuenta"), Cd("📏 Un año *pesa menos*", k="año", y=650)]),
         b2=S("darkgreen", "think", 380, els=[P("⏳", 800, 1250, 1.2, anim="spin")]),
         t=S(hero="happy", els=[P("🗺️", 760, 1100, 1.0, k="nuevas"), P("📸", 900, 1350, 0.9, k="recuerdos"), Cd("✅ Haz *COSAS NUEVAS*", k="haz", bg="green")])))

add(48, "por-que-las-ideas-llegan-en-la-ducha", "Ducha", "bathroom", "canta en la ducha",
    "¿Por qué las mejores ideas se te ocurren en la ducha?",
    "Porque es cuando dejas de pensar en ellas.",
    "Con la mente relajada y sin el móvil, el cerebro deja de concentrarse… y empieza a unir ideas sueltas.",
    B1,
    "Por eso también pasa paseando, conduciendo… o justo antes de dormir.",
    "¿Y el problema?",
    "Que en la ducha no tienes dónde apuntarlas. Ten una libreta cerca.",
    dict(g=S(hero="happy", els=[P("💡", 780, 900, 1.3, k="ideas", anim="pulse"), P("🚿", 900, 1200, 0.9)]),
         r=S("dark", "idle", 540, els=[Cd("😌 Cuando *DEJAS DE PENSAR*", k="dejas", y=700)]),
         e=S("blue", "none", els=[P("📵", 300, 1100, 1.0, k="móvil"), P("🧩", 760, 1100, 1.2, k="unir", anim="spin"), Cd("🧠 Une *IDEAS SUELTAS*", k="ideas", y=700), P("💡", 540, 1450, 1.2, k="sueltas", anim="pulse")]),
         d=S("street", "walk", 200, 420, els=[P("🚶", 760, 1000, 0.8, k="paseando"), P("🚗", 900, 1250, 0.8, k="conduciendo"), P("🛏️", 760, 1500, 0.8, k="dormir")]),
         b2=S("dark", "think", 380, els=[P("🚿", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[P("📓", 800, 1250, 1.3, k="libreta", anim="float"), Cd("✅ Ten una *LIBRETA* cerca", k="libreta", bg="green")])))

add(49, "por-que-el-ultimo-minuto-del-microondas-es-eterno", "Microondas", "house", "se queda mirando el microondas",
    "¿Por qué el último minuto del microondas se hace eterno?",
    "Porque lo estás mirando.",
    "Cuando te fijas en el tiempo, tu cerebro cuenta cada segundo… y el tiempo parece estirarse.",
    B1,
    "Por eso una hora con amigos vuela… y una hora esperando no se acaba nunca.",
    "¿Y la solución?",
    "Haz otra cosa mientras esperas. El minuto pasará volando.",
    dict(g=S(hero="sad", hx=640, els=[Big("0:59", k="minuto", x=760, y=820, size=150, color="red", rot=0), P("🍲", 860, 1150, 0.8)]),
         r=S("dark", "idle", 540, els=[Cd("👀 Porque *LO ESTÁS MIRANDO*", k="mirando", y=700)]),
         e=S("blue", "none", els=[P("⏱️", 540, 1150, 1.8, k="segundo", anim="shake"), Cd("El tiempo se *ESTIRA* 🫠", k="estirarse", y=700)]),
         d=S("blue", "none", els=[Cmp(("🥳", "VUELA"), ("🧍", "ETERNO"), win="l", k="amigos", k2="nunca")]),
         b2=S("darkgreen", "think", 380, els=[P("⏱️", 800, 1250, 1.2, anim="shake")]),
         t=S(hero="happy", els=[P("📖", 800, 1250, 1.1, k="otra"), Cd("✅ Haz *OTRA COSA* mientras", k="otra", bg="green")])))

# ---------------------------------------------------------------- TU CUERPO
add(50, "por-que-sientes-que-caes-al-dormirte", "Caida", "bedroom", "siempre se despierta de un salto",
    "¿Por qué a veces sientes que caes justo al quedarte dormido?",
    "Es un tirón de tus músculos… y es normal.",
    "Al dormirte, tu cuerpo se relaja de golpe. Y a veces el cerebro lo interpreta como una caída… y da un tirón.",
    B1,
    "Le pasa a la gran mayoría de la gente. Y es más frecuente si estás cansado, estresado o has tomado café.",
    "¿Y tiene nombre?",
    "Sí: sacudida hípnica. No es peligrosa. Pero el café, mejor por la mañana.",
    dict(g=S(hero="lie", hx=760, els=[Big("¡AH!", k="caes", x=520, y=800, size=170, color="yellow"), P("💤", 900, 900, 0.9, anim="float")]),
         r=S("dark", "idle", 540, els=[Cd("💪 Un tirón de *TUS MÚSCULOS*", k="tirón", y=700), Cd("✅ Es *NORMAL*", k="normal", y=1550, bg="green")]),
         e=S("blue", "none", els=[P("😴", 540, 1050, 1.5, k="relaja"), Ar(540, 1230, 540, 1520, k="caída", color="#ffd23f"), Cd("🧠 «¡Que *TE CAES*!»", k="caída", y=700, bg="yellow")]),
         d=S("blue", "none", els=[P("😩", 270, 1150, 1.0, k="cansado"), P("😰", 540, 1150, 1.0, k="estresado"), P("☕", 810, 1150, 1.0, k="café"), Cd("Le pasa a *CASI TODOS*", k="mayoría", y=700)]),
         b2=S("dark", "think", 380, els=[P("🏷️", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[Cd("SACUDIDA *HÍPNICA*", k="sacudida", y=650, bg="yellow"), P("☕", 800, 1250, 1.2, k="café"), P("🌅", 920, 1000, 0.8, k="mañana")])))

add(51, "por-que-estornudas-al-mirar-al-sol", "Sol", "street", "estornuda con el sol",
    "¿Por qué hay gente que estornuda al mirar al sol?",
    "Por un cruce de cables en el cerebro.",
    "El nervio que nota la luz y el que provoca el estornudo van muy juntos. Y con un golpe de luz, se activa el estornudo.",
    B1,
    "Le pasa más o menos a una de cada cuatro personas. Y se hereda de padres a hijos.",
    "¿Y tiene nombre?",
    "Se llama reflejo fótico. Si te pasa, ya sabes por qué.",
    dict(g=S(hero="shock", els=[P("☀️", 820, 820, 1.3, anim="pulse"), Big("¡ACHÍS!", k="estornuda", x=640, y=1000, size=130, color="yellow")]),
         r=S("dark", "idle", 540, els=[P("🔌", 820, 1200, 1.2, anim="shake"), Cd("⚡ *CRUCE DE CABLES*", k="cruce", y=700)]),
         e=S("blue", "none", els=[P("💡", 300, 1150, 1.2, k="luz"), P("🤧", 780, 1150, 1.2, k="estornudo"), Ar(400, 1150, 660, 1150, k="juntos", color="#ffd23f"), Cd("👁️ Luz → *ESTORNUDO*", k="golpe", y=700)]),
         d=S("blue", "none", els=[P("🧍", 240, 1150, 1.0), P("🧍", 420, 1150, 1.0), P("🧍", 600, 1150, 1.0), P("🤧", 800, 1150, 1.1, k="cuatro"), Cd("👨‍👩‍👧 Se *HEREDA*", k="hereda", y=1550, bg="yellow")]),
         b2=S("dark", "think", 380, els=[P("🏷️", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[P("😎", 800, 1250, 1.3), Cd("REFLEJO *FÓTICO* ☀️", k="reflejo", bg="green")])))

add(52, "por-que-bostezas-cuando-otro-bosteza", "Bostezo", "office", "acabe de bostezar",
    "¿Por qué bostezas cuando ves a otro bostezar?",
    "Porque el bostezo se contagia.",
    "Al ver a alguien bostezar, tu cerebro lo imita casi sin querer. Incluso te puede pasar ahora, viendo este vídeo.",
    B1,
    "Se contagia más entre familia y amigos que entre desconocidos.",
    "¿Y los animales?",
    "Los perros también pueden contagiarse de tu bostezo.",
    dict(g=S(hero="shock", friend=dict(pose="idle", x=680), hx=300, els=[P("🥱", 680, 820, 1.0, k="otro")]),
         r=S("dark", "idle", 540, els=[P("🥱", 820, 1200, 1.2, anim="pulse"), Cd("🦠 Se *CONTAGIA*", k="contagia", y=700)]),
         e=S("blue", "none", els=[P("🥱", 300, 1150, 1.2, k="alguien"), Ar(420, 1150, 640, 1150, k="imita", color="#ffd23f"), P("🥱", 780, 1150, 1.2, k="imita"), Cd("📱 ¿Te ha pasado *AHORA*?", k="ahora", y=1550, bg="yellow")]),
         d=S("blue", "none", els=[Cmp(("👨‍👩‍👧", "FAMILIA"), ("🕴️", "DESCONOCIDOS"), win="l", k="familia", k2="desconocidos")]),
         b2=S("dark", "think", 380, els=[P("🐕", 800, 1300, 1.2, anim="float")]),
         t=S(hero="happy", els=[P("🐶", 800, 1450, 1.4, k="perros"), Cd("🐶 ¡Los *PERROS* también!", k="perros", bg="green")])))

add(53, "por-que-se-arrugan-los-dedos-en-el-agua", "Dedos", "bathroom", "se pasa horas en la bañera",
    "¿Por qué se te arrugan los dedos en el agua?",
    "No es que se empapen. Lo hace tu cuerpo a propósito.",
    "Tus nervios estrechan los vasos sanguíneos de los dedos… y la piel se arruga.",
    B1,
    "Si el nervio de un dedo está dañado, ese dedo no se arruga.",
    "¿Y para qué sirve?",
    "En un estudio, con los dedos arrugados la gente cogía cosas mojadas más rápido. Agarran como una rueda.",
    dict(g=S(hero="shock", els=[P("🖐️", 800, 1100, 1.3, anim="shake"), Bb("¡Parezco una *pasa*! 🍇", k="arrugan")]),
         r=S("dark", "idle", 540, els=[Cd("🧠 Es *A PROPÓSITO*", k="propósito", y=700)]),
         e=S("blue", "none", els=[P("⚡", 540, 1150, 1.6, k="nervios", anim="pulse"), Cd("Los nervios *ESTRECHAN* los vasos", k="estrechan", y=700, size=52), P("🫠", 820, 1500, 1.0, k="arruga")]),
         d=S("blue", "none", els=[Cmp(("🖐️", "NERVIO OK"), ("☝️", "DAÑADO: LISO"), win="l", k="dañado", k2="arruga")]),
         b2=S("darkgreen", "think", 380, els=[P("🤔", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[P("🛞", 800, 1150, 1.3, k="rueda", anim="spin"), Cd("💧 Agarran mejor *EN MOJADO*", k="rápido", bg="green", size=52)])))

add(54, "por-que-odias-tu-voz-grabada", "Voz", "office", "odia escuchar sus audios",
    "¿Por qué odias tu voz cuando la oyes grabada?",
    "Porque no es la voz que tú oyes.",
    "Cuando hablas, te oyes por el aire… y también por los huesos de la cabeza, que la hacen sonar más grave.",
    B1,
    "La grabación es justo cómo te oyen los demás. Y tu cerebro no la reconoce como tuya.",
    "¿Entonces cuál es la de verdad?",
    "La grabada. Esa es la que conoce todo el mundo… menos tú.",
    dict(g=S(hero="shock", els=[P("📱", 800, 1150, 1.2, anim="float"), Bb("¿*Esa* es mi voz? 😖", k="grabada")]),
         r=S("dark", "idle", 540, els=[Cd("🎙️ No es *LA QUE TÚ OYES*", k="oyes", y=700)]),
         e=S("blue", "none", els=[P("🌬️", 300, 1150, 1.2, k="aire"), P("🦴", 780, 1150, 1.2, k="huesos"), Cd("🦴 Por los huesos *MÁS GRAVE*", k="grave", y=700, size=52)]),
         d=S("blue", "none", els=[P("👂", 540, 1150, 1.7, k="demás", anim="pulse"), Cd("🎧 Así te oyen *LOS DEMÁS*", k="demás", y=700)]),
         b2=S("dark", "think", 380, els=[P("🎙️", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[P("📱", 800, 1250, 1.2), Cd("✅ La *GRABADA* es la real", k="grabada", bg="green")])))

add(55, "por-que-lloras-al-cortar-cebolla", "Cebolla", "house", "llora cortando cebolla",
    "¿Por qué lloras al cortar cebolla?",
    "Porque la cebolla se defiende.",
    "Al cortarla, rompes sus células y suelta un gas que llega a tus ojos. Y tus ojos lloran para quitárselo de encima.",
    B1,
    "Es su forma de evitar que se la coman los animales.",
    "¿Y cómo lo evitas?",
    "Usa un cuchillo bien afilado, o mete la cebolla un rato en la nevera antes de cortarla.",
    dict(g=S(hero="sad", hx=640, els=[P("🧅", 820, 1250, 1.1, anim="shake"), P("😭", 640, 820, 0.9, k="lloras")]),
         r=S("dark", "idle", 540, els=[P("🧅", 820, 1200, 1.3, anim="shake"), Cd("🛡️ La cebolla *SE DEFIENDE*", k="defiende", y=700)]),
         e=S("blue", "none", els=[P("🔪", 300, 1100, 1.1, k="cortarla"), P("💨", 560, 1150, 1.2, k="gas", anim="float"), P("😢", 820, 1150, 1.2, k="ojos"), Cd("💨 Suelta un *GAS*", k="gas", y=700)]),
         d=S("blue", "none", els=[P("🐭", 540, 1150, 1.6, k="animales", anim="shake"), Cd("🚫 ¡Que *NO TE LA COMAS*!", k="evitar", y=700)]),
         b2=S("darkgreen", "think", 380, els=[P("🧅", 800, 1250, 1.2)]),
         t=S(hero="happy", hx=640, els=[P("🔪", 820, 1050, 1.0, k="cuchillo"), P("❄️", 900, 1300, 1.0, k="nevera", anim="pulse"), Cd("✅ Cuchillo *AFILADO* o *NEVERA*", k="afilado", bg="green", size=52)])))

add(56, "por-que-se-te-duerme-el-pie", "Pie", "house", "siempre se sienta encima de su pie",
    "¿Por qué se te duerme el pie?",
    "Porque estás aplastando un nervio.",
    "Al sentarte encima o cruzar las piernas, aprietas el nervio y deja de mandar señales. El pie se queda sin sensación.",
    B1,
    "Las hormigas que notas después son el nervio despertando y volviendo a enviar señales de golpe.",
    "¿Y qué haces?",
    "Cambia de postura y muévelo suave. En unos minutos se pasa.",
    dict(g=S(hero="sad", els=[P("🦶", 780, 1300, 1.2, anim="shake"), Bb("No lo *siento* 😵", k="duerme")]),
         r=S("dark", "idle", 540, els=[Cd("🗜️ Aplastas un *NERVIO*", k="nervio", y=700)]),
         e=S("blue", "none", els=[P("🪑", 300, 1150, 1.2, k="sentarte"), P("📵", 780, 1150, 1.2, k="señales"), Cd("Sin *SEÑALES* = sin sensación", k="señales", y=700, size=52)]),
         d=S("blue", "none", els=[P("🐜", 360, 1100, 0.8, k="hormigas", anim="shake"), P("🐜", 560, 1250, 0.8, k="hormigas", anim="shake"), P("🐜", 760, 1100, 0.8, k="notas", anim="shake"), Cd("⚡ El nervio *DESPIERTA*", k="despertando", y=700)]),
         b2=S("dark", "think", 380, els=[P("🦶", 800, 1250, 1.2)]),
         t=S(hero="walk", hx=220, hx2=460, els=[Cd("✅ Cambia de *POSTURA*", k="postura", bg="green"), P("⏱️", 820, 1250, 1.1, k="minutos", anim="spin")])))

add(57, "por-que-te-ruge-la-tripa", "Tripa", "house", "siempre tiene hambre",
    "¿Por qué te ruge la tripa cuando tienes hambre?",
    "Porque tu intestino está haciendo limpieza.",
    "Cuando está vacío, se contrae para barrer los restos. Y con poca comida dentro, el aire y los líquidos suenan más.",
    B1,
    "Las tripas suenan siempre, también después de comer. Pero con el estómago lleno, se oye mucho menos.",
    "¿Y tiene nombre?",
    "Se llaman borborigmos. Y sí: es tu cuerpo avisando de que toca comer.",
    dict(g=S(hero="shock", els=[Big("GRRR", k="ruge", x=760, y=1100, size=150, color="yellow")]),
         r=S("dark", "idle", 540, els=[P("🧹", 820, 1200, 1.3, anim="shake"), Cd("🧹 Tu intestino *HACE LIMPIEZA*", k="limpieza", y=700, size=52)]),
         e=S("blue", "none", els=[P("🧹", 300, 1150, 1.2, k="barrer", anim="shake"), P("💨", 780, 1150, 1.2, k="aire", anim="float"), Cd("Vacío = *SUENA MÁS* 🔊", k="suenan", y=700)]),
         d=S("blue", "none", els=[Cmp(("🍽️", "LLENO: BAJITO"), ("🫙", "VACÍO: ¡GRR!"), win="r", k="siempre", k2="menos")]),
         b2=S("dark", "think", 380, els=[P("🏷️", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[Cd("BORBORIGMOS 🗣️", k="borborigmos", y=650, bg="yellow"), P("🍔", 800, 1300, 1.3, k="comer", anim="float")])))

# ---------------------------------------------------------------- OBJETOS DE TODOS LOS DÍAS
add(58, "por-que-las-ventanillas-del-avion-son-redondas", "Ventanillas", "plane", "siempre pide ventanilla",
    "¿Por qué las ventanillas de los aviones son redondas?",
    "Porque las esquinas son un peligro.",
    "Con la presión del vuelo, la tensión se acumula en las esquinas. Y vuelo tras vuelo, ahí empiezan a salir grietas.",
    B1,
    "En los años cincuenta, varios aviones Comet se partieron en el aire, y las grietas empezaban en las esquinas de sus aberturas.",
    "¿La solución?",
    "Esquinas redondas. Así la tensión se reparte y no se rompe.",
    dict(g=S(hero="point", els=[Bb("¿Por qué *redondas*? 🤔", k="redondas")]),
         r=S("dark", "idle", 540, els=[Cd("⚠️ Las esquinas son *UN PELIGRO*", k="esquinas", y=700, size=52)]),
         e=S("blue", "none", els=[Big("⬜", k="tensión", x=540, y=1250, size=360, color="white", rot=0), P("💥", 700, 1050, 0.9, k="esquinas", anim="pulse"), Cd("Tensión en las *ESQUINAS* → grietas", k="grietas", y=700, size=50)]),
         d=S("blue", "none", els=[Cd("✈️ AVIONES *COMET* · años 50", k="Comet", y=650), P("✈️", 540, 1200, 1.8, k="partieron", anim="shake"), P("💥", 680, 1100, 1.0, k="grietas", anim="pulse")]),
         b2=S("dark", "think", 380, els=[P("🛠️", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[Cmp(("⬜", "ESQUINAS"), ("⚪", "REDONDA"), win="r", k="esquinas", k2="reparte", y=1100)])))

add(59, "por-que-bajan-las-luces-del-avion", "Luces", "plane", "tiene miedo a volar",
    "¿Por qué bajan las luces del avión al aterrizar?",
    "Por tu seguridad.",
    "Si hubiera que evacuar, tus ojos ya estarían acostumbrados a la oscuridad… y verías mejor la salida.",
    B1,
    "Por eso también te piden subir la persiana: para ver fuera y que la tripulación vea si hay algún problema.",
    "¿Y las luces del suelo?",
    "Marcan el camino hasta la salida. Fíjate la próxima vez que vueles.",
    dict(g=S(hero="shock", els=[P("💡", 800, 1000, 1.1, k="luces", anim="pulse"), Bb("¿Y la *luz*? 😨", k="aterrizar")]),
         r=S("dark", "idle", 540, els=[Cd("🛡️ Por tu *SEGURIDAD*", k="seguridad", y=700)]),
         e=S("dark", "none", els=[P("👁️", 540, 1100, 1.6, k="ojos", anim="pulse"), Cd("🌑 Ojos *ACOSTUMBRADOS*", k="acostumbrados", y=700), P("🚪", 820, 1500, 1.0, k="salida")]),
         d=S(hero="point", els=[P("🪟", 800, 1100, 1.2, k="persiana"), Cd("⬆️ Sube la *PERSIANA*", k="persiana", bg="yellow")]),
         b2=S("dark", "think", 380, els=[P("🔦", 800, 1250, 1.2)]),
         t=S("dark", "point", 300, els=[Ar(420, 1700, 1000, 1700, k="camino", color="#ffd23f"), P("🚪", 900, 1400, 1.2, k="salida"), Cd("✅ Te llevan a *LA SALIDA*", k="salida", bg="green")])))

add(60, "por-que-el-capuchon-del-boli-tiene-un-agujero", "Boli", "office", "muerde los bolis",
    "¿Por qué el capuchón del boli tiene un agujero?",
    "Para salvar vidas.",
    "Si alguien se lo traga por accidente, el agujero deja pasar algo de aire mientras llega la ayuda.",
    B1,
    "Mucha gente muerde el capuchón sin darse cuenta. Por eso se diseñó así.",
    "¿Y el agujerito del lado?",
    "Iguala la presión dentro del boli, para que la tinta salga bien.",
    dict(g=S(hero="think", els=[P("🖊️", 800, 1150, 1.3, anim="float"), Bb("¿Para qué el *agujero*?", k="agujero")]),
         r=S("dark", "idle", 540, els=[Cd("❤️ Para *SALVAR VIDAS*", k="salvar", y=700)]),
         e=S("blue", "none", els=[P("🖊️", 400, 1150, 1.3, k="traga"), P("🌬️", 700, 1150, 1.3, k="aire", anim="float"), Cd("🌬️ Deja pasar *AIRE*", k="aire", y=700), P("🚑", 820, 1550, 0.9, k="ayuda")]),
         d=S(hero="sad", els=[P("🖊️", 420, 920, 0.8, k="muerde", anim="shake"), Cd("😬 ¿Tú también *LO MUERDES*?", k="muerde", bg="yellow")]),
         b2=S("dark", "think", 380, els=[P("🔍", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[P("🖋️", 800, 1250, 1.3, k="tinta"), Cd("⚖️ Iguala la *PRESIÓN*", k="presión", bg="green")])))

add(61, "por-que-los-vaqueros-tienen-un-bolsillo-diminuto", "Vaqueros", "street", "no sabía para qué era ese bolsillo",
    "¿Por qué los vaqueros tienen un bolsillo diminuto?",
    "Porque era para el reloj.",
    "Cuando nacieron los vaqueros, en el siglo diecinueve, los trabajadores llevaban reloj de bolsillo… y ahí iba protegido.",
    B1,
    "Los botoncitos de metal de las esquinas, los remaches, están para que los bolsillos no se rompan.",
    "¿Y hoy para qué sirve?",
    "Para monedas, una llave… o para nada. Pero ahí sigue.",
    dict(g=S(hero="think", els=[P("👖", 800, 1150, 1.4, anim="float"), Bb("¿Y este *bolsillito*?", k="diminuto")]),
         r=S("dark", "idle", 540, els=[P("⏱️", 820, 1200, 1.3, anim="float"), Cd("⏱️ Era para *EL RELOJ*", k="reloj", y=700)]),
         e=S("blue", "none", els=[P("⛏️", 300, 1150, 1.2, k="trabajadores"), P("⏱️", 760, 1150, 1.3, k="reloj", anim="float"), Cd("🤠 SIGLO *XIX*", k="siglo", y=700, bg="yellow")]),
         d=S("blue", "none", els=[P("👖", 540, 1150, 1.8), P("🔩", 760, 1000, 1.0, k="remaches", anim="pulse"), Cd("🔩 REMACHES: *más fuertes*", k="remaches", y=700)]),
         b2=S("dark", "think", 380, els=[P("👖", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[P("🪙", 700, 1100, 0.9, k="monedas"), P("🔑", 880, 1250, 0.9, k="llave"), Cd("🤷 Para *NADA*… ¡pero ahí sigue!", k="nada", bg="green", size=52)])))

add(62, "por-que-la-caja-negra-es-naranja", "CajaNegra", "plane", "sabe de aviones",
    "¿Por qué la caja negra de un avión es naranja?",
    "Para poder encontrarla.",
    "Tras un accidente hay que buscarla entre los restos… y el naranja chillón se ve mucho mejor.",
    B1,
    "Aguanta golpes enormes y fuego intenso. Y si cae al agua, emite una señal para que la encuentren.",
    "¿Y por qué la llaman negra?",
    "Hay varias teorías… pero ninguna segura. Lo que sí es seguro: es naranja.",
    dict(g=S(hero="shock", els=[P("🟧", 800, 1150, 1.4, k="naranja", anim="pulse"), Bb("¿*Negra*? ¡Si es naranja!", k="naranja")]),
         r=S("dark", "idle", 540, els=[Cd("🔍 Para *ENCONTRARLA*", k="encontrarla", y=700)]),
         e=S("blue", "none", els=[P("🔍", 540, 1150, 1.6, k="buscarla", anim="float"), Cd("🟧 El naranja *SE VE MEJOR*", k="naranja", y=700)]),
         d=S("blue", "none", els=[P("💥", 270, 1150, 1.0, k="golpes"), P("🔥", 540, 1150, 1.0, k="fuego"), P("📡", 810, 1150, 1.0, k="señal", anim="pulse"), Cd("💪 *INDESTRUCTIBLE*", k="aguanta", y=700, bg="yellow")]),
         b2=S("dark", "think", 380, els=[P("⬛", 800, 1250, 1.2)]),
         t=S(hero="point", els=[P("🟧", 800, 1250, 1.4, k="naranja", anim="pulse"), Cd("🤷 Nadie sabe *POR QUÉ «NEGRA»*", k="teorías", bg="green", size=52)])))

add(63, "por-que-el-teclado-no-esta-en-orden-alfabetico", "Teclado", "office", "escribe más rápido que nadie",
    "¿Por qué el teclado no está en orden alfabético?",
    "Por culpa de las máquinas de escribir.",
    "El teclado que usas, el {QWERTY|cuérti}, nació para las máquinas de escribir en el siglo diecinueve. Y lo seguimos usando.",
    B1,
    "Se cuenta que separaba las letras más usadas para que las teclas no se atascaran.",
    "¿Y por qué no lo cambiamos?",
    "Porque todos aprendimos con él. Cambiarlo sería un lío.",
    dict(g=S(hero="think", els=[Cd("Q W E R T Y", k="teclado", y=650, size=72), Bb("¿Y el *A B C*? 🤔", k="alfabético")]),
         r=S("dark", "idle", 540, els=[P("📠", 820, 1200, 1.3), Cd("⌨️ Culpa de las *MÁQUINAS DE ESCRIBIR*", k="máquinas", y=700, size=50)]),
         e=S("blue", "none", els=[P("📠", 540, 1150, 1.8, k="máquinas"), Cd("*QWERTY* · siglo XIX", k="QWERTY", y=700, bg="yellow")]),
         d=S("blue", "none", els=[P("⌨️", 540, 1150, 1.8, k="letras", anim="shake"), Cd("🔒 Que no se *ATASCARAN*", k="atascaran", y=700)]),
         b2=S("dark", "think", 380, els=[P("⌨️", 800, 1250, 1.2)]),
         t=S(hero="happy", els=[P("🤯", 800, 1250, 1.2, k="lío"), Cd("🔁 Todos aprendimos *CON ÉL*", k="aprendimos", bg="green")])))

# ---------------------------------------------------------------- RECURSOS EXTRA
# Escenas que usan los formatos «adónde va el dinero» (Sp), «corte por dentro» (Sec),
# «anatomía» (Bd) y «videojuego pixel» (Hd). Sustituyen a la escena original de esa parte.
def over(n, part, scene):
    next(v for v in V if v["n"] == n)["sc"][part] = scene

# dinero
over(38, "e", S("blue", "none", els=[Cd("🎟️ ¿Adónde va tu *ENTRADA*?", k="entrada", y=640, size=54),
    Sp([I("🎬 DISTRIBUIDORA", 6, PK, k="distribuidora"), I("🏢 CINE", 4, BL, k="estrenos")], y=1150, title="TU ENTRADA")]))
over(38, "d", S("blue", "none", els=[Cd("Hacer palomitas cuesta *casi nada* 🤏", k="poco", y=640, size=50),
    Sp([I("COSTE", 1, GR, k="maíz", e="🌽"), I("💰 LO QUE GANA EL CINE", 6, G, k="gana")], y=1150, title="🍿 TUS PALOMITAS"),
    Cd("💰 El bar = *EL NEGOCIO*", k="bar", y=1600, bg="yellow")]))
over(47, "d", S("blue", "none", els=[
    Sp([I("1 AÑO", 1, Y, k="quinta"), I(None, 4, GR, k="quinta")], y=900, title="👦 CON 5 AÑOS"),
    Sp([I("1 AÑO", 1, Y, k="Para"), I(None, 49, GR, k="Para")], y=1420, title="🧔 CON 50 AÑOS")]))
# videojuego
over(49, "e", S("dark", "none", els=[Hd("MICROONDAS", 60, 53, "PACIENCIA",
    [I("¡SEGUNDO A SEGUNDO!", color=Y, k="cuenta"), I("EL TIEMPO SE ESTIRA", color=W_, k="estirarse")], y=1000)]))
# anatomía
over(50, "e", S("blue", "none", els=[Cd("😴 El cuerpo se *RELAJA DE GOLPE*", k="relaja", y=620, size=50),
    Bd("head", [I("🧠 ¿¡UNA CAÍDA!?", color=Y, k="cerebro", part="brain")], y=1230, s=0.95),
    Big("¡TIRÓN!", k="tirón", x=540, y=1800, size=150, color="red")]))
over(51, "e", S("blue", "none", els=[Bd("head", [
    I("👁️ NERVIO DE LA LUZ", color=Y, k="nervio", part="optic"), I("🤧 NERVIO DEL ESTORNUDO", color="#5ad1ff", k="provoca", part="trigem"),
    I(None, k="golpe", part="eye"), I("¡ACHÍS!", color=R, k="activa", part="nose")], x=430, y=1180),
    Cd("⚡ Van *MUY JUNTOS*", k="juntos", y=620)]))
over(52, "e", S("blue", "none", els=[Bd("head", [I("🧠 LO IMITA", color=Y, k="cerebro", part="brain"),
    I("🥱 ¡TÚ TAMBIÉN!", color=W_, k="Incluso", part="mouth")], x=470, y=1200)]))
over(53, "e", S("blue", "none", els=[Bd("hand", [I("⚡ NERVIOS", color=Y, k="nervios", part="nerve"),
    I("🩸 VASOS MÁS ESTRECHOS", color=R, k="estrechan", part="vessels"), I("¡SE ARRUGA!", color=W_, k="arruga", part="wrinkle")], x=520, y=1200)]))
over(54, "e", S("blue", "none", els=[Bd("head", [I("🌬️ POR EL AIRE", color="#8fd3ff", k="aire", part="air"),
    I("🦴 POR LOS HUESOS", color=W_, k="huesos", part="bone")], x=560, y=1150, s=0.95),
    Cd("🔉 Por dentro suena *MÁS GRAVE*", k="grave", y=620, size=50)]))
over(55, "e", S("blue", "none", els=[P("🧅", 960, 1260, 0.8, k="cortarla"), Bd("head", [I("💨 GAS", color=G, k="gas", part="gas"),
    I("👁️ ¡A TUS OJOS!", color=Y, k="ojos", part="eye"), I("💧 LÁGRIMAS", color=BL, k="lloran", part="tear")], x=400, y=1180)]))
over(56, "e", S("blue", "none", els=[Bd("leg", [I("⚡ NERVIO", color=Y, k="sentarte", part="nerve"),
    I("⬇️ LO APRIETAS", color=R, k="aprietas", part="press")], x=600, y=1180),
    Cd("🦶 Pie *SIN SENSACIÓN*", k="sensación", y=1700, bg="white")]))
over(56, "d", S("blue", "none", els=[Bd("leg", [I("⚡ DESPIERTA", color=Y, k="nervio", part="nerve"),
    I("🐜 ¡HORMIGUEO!", color=W_, k="hormigas", part="tingle")], x=600, y=1180)]))
over(57, "e", S("blue", "none", els=[Bd("gut", [I("VACÍO", color=W_, k="vacío", part="stomach"),
    I("🌀 SE CONTRAE", color=Y, k="contrae", part="contract"), I("💨 AIRE", color=W_, k="aire", part="gas"),
    I("🔊 ¡GRRR!", color=R, k="suenan", part="sound")], x=500, y=1220, s=0.95)]))
# corte por dentro
over(61, "e", S("blue", "none", els=[Cd("📅 Siglo *XIX*", k="siglo", y=620),
    Sec([I("BOLSILLO", color="#5a7cc8", k="trabajadores"), I("BOLSILLITO", color="#7fa0e0", k="bolsillo"),
         I("RELOJ", color="#ffffff", k="protegido", e="⌚")], shell="#2c4580", title="✂️ POR DENTRO", y=1200)]))
over(62, "d", S("blue", "none", els=[Cd("Aguanta *GOLPES* y *FUEGO*", k="Aguanta", y=620),
    Sec([I("ACERO", color="#c5cad6", k="golpes", e="🛡️"), I("AISLANTE", color="#ffe27a", k="fuego", e="🔥"),
         I("DATOS", color="#7fc8f8", k="intenso", e="💾")], title="✂️ POR DENTRO", y=1170),
    Cd("📡 En el agua: *EMITE SEÑAL*", k="señal", y=1700, bg="yellow", size=50)]))


# ---------------------------------------------------------------- SERIE «DILEMAS» (64–68)
# Mismas 8 fases: gancho = el dilema, respuesta = lo que dice la mayoría, explicación = por qué cuesta,
# bucle, dato de un estudio real, bucle-pregunta, remate. Fuentes en el comentario de cada uno.
DIL = dict(badge="🤔 ¿QUÉ HARÍAS?", follow="Sígueme si quieres más dilemas.", fcard="Sígueme para más *DILEMAS* 🤔", serie="«Dilemas»",
           fpie="Sígueme para más dilemas 🤔", ask="¿Tú qué harías? Te leo en comentarios 👇",
           h1="#dilema #dilemamoral #queharias #curiosidades", tags="#psicologia #filosofia #datoscuriosos")

# Cohn, Maréchal, Tannenbaum y Zünd (2019), Science: >17.000 carteras, 40 países; con dinero 51 % devueltas, vacías 40 %;
# con mucho dinero (EE. UU., R. Unido, Polonia) aún más. Explicación de los autores: no querer verse como ladrón.
add(64, "dilema-la-cartera", "Cartera", "street", "siempre dice que la devolvería",
    "Te encuentras una cartera con cien euros y el DNI. Nadie te ha visto. ¿Te la quedas?",
    "La mayoría dice que la devolvería. Pero decirlo es fácil.",
    "Nadie se enteraría. Pero lo que haces cuando nadie te mira dice quién eres.",
    B1,
    "Unos científicos perdieron a propósito diecisiete mil carteras en cuarenta países. Las que tenían dinero se devolvieron más.",
    "¿Y si llevaban mucho más dinero?",
    "Todavía más. Quedárnosla nos haría sentir ladrones, y eso pesa más que el dinero.",
    dict(g=S(hero="shock", hx=300, els=[P("👛", 780, 1250, 1.2, k="cartera", anim="float"), P("💶", 900, 1050, 0.8, k="euros", anim="float"), Bb("¿Nadie me *ha visto*? 👀", k="visto", x=560, y=760)]),
         r=S("dark", "idle", 540, els=[Cd("Decirlo es *FÁCIL* 😏", k="fácil", y=700)]),
         e=S(hero="think", hx=300, els=[Cd("👀 Cuando *NADIE TE MIRA*…", k="mira", bg="yellow"), P("💶", 800, 1250, 1.0, k="enteraría", anim="float")]),
         d=S("blue", "none", els=[Cd("👛 *17.000* carteras · 40 países", k="diecisiete", y=650), Cmp(("💶", "CON €: 51 %"), ("🫥", "VACÍAS: 40 %"), win="l", k="dinero", k2="devolvieron")]),
         b2=S("dark", "think", 380, els=[P("💰", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="happy", els=[P("📮", 790, 1500, 1.3, k="todavía"), Cd("🦹 Nadie quiere *SENTIRSE LADRÓN*", k="ladrones", bg="green")])), **DIL)

# Hauser, Cushman, Young, Jin y Mikhail (2007), Mind & Language: ~5.000 personas; 89 % ve bien la palanca, 11 % empujar.
add(65, "dilema-el-tren", "Tren", "street", "se cree muy lógico",
    "Un tren sin frenos va directo hacia cinco personas. Si tiras de una palanca, se desvía… y atropella a una. ¿Tiras?",
    "Casi todo el mundo dice que sí: mejor salvar a cinco.",
    "Ahora cambia una cosa: para frenarlo tienes que empujar a alguien desde un puente. Y casi todos dicen que no.",
    B1,
    "En un experimento con miles de personas, el ochenta y nueve por ciento veía bien tirar de la palanca. Empujar, solo el once.",
    "¿Por qué, si salvas a las mismas cinco?",
    "Porque empujar con tus propias manos se siente como matar. Tirar de una palanca, no.",
    dict(g=S("blue", "shock", 260, els=[P("🚂", 700, 950, 1.3, anim="shake"), P("👥", 900, 1250, 1.0, k="cinco"), P("🕹️", 620, 1500, 0.9, k="palanca"), P("🧍", 920, 1550, 0.8, k="atropella")]),
         r=S("dark", "idle", 540, els=[Cd("✅ *SÍ*: mejor salvar a 5", k="salvar", y=700)]),
         e=S(hero="think", hx=300, els=[Cd("🫸 ¿*EMPUJAR* a alguien?", k="empujar", bg="yellow"), P("🌉", 790, 1150, 1.2, k="puente"), Big("NO", k="no", x=800, y=1550, size=180, color="red")]),
         d=S("blue", "none", els=[Cd("🧪 Miles de personas", k="miles", y=650), Cmp(("🕹️", "PALANCA 89 %"), ("🫸", "EMPUJAR 11 %"), win="l", k="palanca", k2="empujar")]),
         b2=S("dark", "think", 380, els=[P("⚖️", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="point", els=[P("🖐️", 790, 1300, 1.2, k="manos", anim="pulse"), Cd("🖐️ Con tus manos *SE SIENTE PEOR*", k="matar", bg="green")])), **DIL)

# DePaulo et al. (1996), J. Pers. Soc. Psychol.: diarios de 147 personas, 1–2 mentiras al día, ~1 de cada 4 para beneficiar a otro.
# Levine y Cohen (2018), J. Exp. Psychol. General: ser totalmente sincero 3 días fue más agradable de lo que la gente esperaba.
add(66, "dilema-la-mentira", "Mentira", "house", "siempre te dice lo que quieres oír",
    "Tu mejor amigo ha metido todos sus ahorros en un negocio. Y es malísimo. ¿Le dices la verdad?",
    "La mayoría le mentiría un poquito para no hacerle daño.",
    "Si le dices la verdad, le duele hoy. Si le mientes, puede perderlo todo mañana.",
    B1,
    "Un estudio pidió a más de cien personas apuntar sus mentiras: una o dos al día. Y una de cada cuatro, para proteger a alguien.",
    "¿Y si fueras sincero siempre?",
    "Lo probaron durante tres días, y la gente lo pasó mucho mejor de lo que temía. La verdad duele menos de lo que crees.",
    dict(g=S(hero="shock", hx=300, friend=dict(pose="happy", x=720), els=[Cd("📉 Es *MALÍSIMO*", k="malísimo", y=650), P("💸", 540, 950, 1.0, k="ahorros", anim="float")]),
         r=S("dark", "idle", 540, els=[Cd("🤥 Mentira *PIADOSA*", k="mentiría", y=700)]),
         e=S("blue", "none", els=[Cmp(("😢", "VERDAD: DUELE"), ("💥", "MENTIRA: RUINA"), win="l", k="verdad", k2="mañana")]),
         d=S("blue", "none", els=[Cd("📒 *1 o 2* mentiras al día", k="mentiras", y=650), Big("1 de 4 🛡️", k="cuatro", y=1200, size=150)]),
         b2=S("dark", "think", 380, els=[P("😬", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="happy", hx=300, friend=dict(pose="happy", x=720), els=[Cd("✅ La verdad *DUELE MENOS*", k="duele", bg="green")])), **DIL)

# Nozick (1974), Anarquía, Estado y utopía: la «máquina de experiencias».
# De Brigard (2010), Philosophical Psychology: si ya estás conectado, en el caso neutro el 46 % elige quedarse (sesgo del statu quo).
add(67, "dilema-la-maquina", "Maquina", "bedroom", "vive en su mundo",
    "Una máquina te da la vida perfecta: dinero, amor y éxito. Pero nada sería real. ¿Te conectarías para siempre?",
    "La mayoría dice que no. Queremos que lo bueno pase de verdad.",
    "Lo planteó un filósofo en mil novecientos setenta y cuatro, y se convirtió en un clásico: elegimos lo real aunque sea peor.",
    B1,
    "Pero otro investigador le dio la vuelta: ¿y si ya estuvieras conectado y pudieras salir? Casi la mitad elegía quedarse.",
    "¿Entonces qué nos frena?",
    "No es lo real: es lo de siempre. Nos da miedo cambiar la vida que ya conocemos.",
    dict(g=S(hero="shock", hx=280, els=[Cd("❌ Nada sería *REAL*", k="real", y=650), P("🥽", 760, 1000, 1.2, k="máquina", anim="float"), P("💰", 640, 1300, 0.8, k="dinero"), P("❤️", 800, 1350, 0.8, k="amor"), P("🏆", 950, 1300, 0.8, k="éxito")]),
         r=S("dark", "idle", 540, els=[Cd("🙅 La mayoría: *NO*", k="no", y=700)]),
         e=S(hero="think", hx=280, els=[Big("1974", k="filósofo", x=770, y=980, size=170), Cd("📖 Elegimos *LO REAL*", k="real", bg="yellow")]),
         d=S("blue", "none", els=[Cd("🔌 ¿Y si *YA* estás conectado?", k="conectado", y=650), Big("46 %", k="mitad", y=1200, size=220)]),
         b2=S("dark", "think", 380, els=[P("🔌", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="point", els=[P("🏠", 790, 1350, 1.2, k="siempre"), Cd("🏠 Preferimos *LO CONOCIDO*", k="conocemos", bg="green")])), **DIL)

# Güth, Schmittberger y Schwarze (1982); Camerer (2003), Behavioral Game Theory: ofertas <20 % rechazadas ~la mitad de las veces;
# lo más ofrecido, 40–50 %.
add(68, "dilema-los-cien-euros", "Ultimatum", "office", "siempre reparte a su favor",
    "Un desconocido tiene cien euros y te ofrece veinte. Si dices que no, nadie se lleva nada. ¿Aceptas?",
    "Lo lógico es aceptar: veinte euros es mejor que nada.",
    "Pero mucha gente dice que no. Prefiere perder su parte antes que dejar que el otro se aproveche.",
    B1,
    "Es el juego del ultimátum. Probado por todo el mundo, las ofertas de menos del veinte por ciento se rechazan casi la mitad de las veces.",
    "¿Y qué ofrece la mayoría?",
    "Casi la mitad. Porque sabemos que el otro castiga lo injusto, aunque le cueste dinero.",
    dict(g=S(hero="think", hx=300, friend=dict(pose="happy", x=730), els=[Cd("💶 *80* para él · *20* para ti", k="veinte", y=650), P("💶", 540, 950, 1.0, k="euros", anim="float")]),
         r=S("dark", "idle", 540, els=[Cd("🧮 Lo lógico: *ACEPTAR*", k="aceptar", y=700)]),
         e=S(hero="shock", hx=300, els=[Cd("😤 Mejor *NADA* que injusto", k="aproveche", bg="yellow"), Big("NO", k="no", x=790, y=1020, size=200, color="red")]),
         d=S("blue", "none", els=[Cd("🌍 Juego del *ULTIMÁTUM*", k="ultimátum", y=650), Big("50 % ❌", k="mitad", y=1200, size=170, color="red")]),
         b2=S("dark", "think", 380, els=[P("🤝", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="happy", hx=300, friend=dict(pose="happy", x=730), els=[Cd("🤝 Casi *MITAD Y MITAD*", k="mitad", bg="green")])), **DIL)

# Milgram (1963), J. Abnormal and Social Psychology: 26 de 40 (65 %) llegaron a 450 V; los psiquiatras consultados
# predijeron ~0,1 %. Experimentos en Yale desde 1961.
add(73, "dilema-la-orden", "Orden", "office", "siempre hace lo que le mandan",
    "Un científico te pide que des descargas eléctricas a un desconocido cada vez que falle. Él grita. ¿Hasta dónde llegarías?",
    "Casi todo el mundo dice que pararía enseguida.",
    "Pero el científico insiste: «el experimento requiere que continúe». Y la responsabilidad ya no parece tuya.",
    B1,
    "En mil novecientos sesenta y uno, Milgram lo probó en Yale. Las descargas eran falsas, pero ellos no lo sabían. Sesenta y cinco de cada cien llegaron hasta el final.",
    "¿Y cuántos creían que lo harían?",
    "Los expertos calcularon que casi nadie. Por eso es peligroso decir «yo nunca lo haría».",
    dict(g=S(hero="shock", hx=280, friend=dict(pose="sad", x=760), els=[Cd("😱 ¿Hasta *DÓNDE* llegarías?", k="dónde", y=650), P("⚡", 540, 980, 1.2, k="descargas", anim="pulse")]),
         r=S("dark", "idle", 540, els=[Cd("✋ «Yo pararía *ENSEGUIDA*»", k="enseguida", y=700)]),
         e=S(hero="think", hx=300, els=[Cd("🥼 «El experimento *REQUIERE* que continúe»", k="requiere", bg="yellow"), P("🥼", 790, 1250, 1.1, k="científico")]),
         d=S("blue", "none", els=[Cd("🏛️ Yale, *1961*", k="milgram", y=650), P("⚡", 540, 1000, 1.3, k="descargas", anim="pulse"), Big("65 %", k="cinco", y=1450, size=220, color="red")]),
         b2=S("dark", "think", 380, els=[P("🧠", 800, 1300, 1.2, anim="shake")]),
         t=S("dark", "point", 300, els=[Cd("⚠️ Cuidado con el *«YO NUNCA»*", k="nunca", bg="green"), Big("0,1 %", k="expertos", x=770, y=1150, size=150)])), **DIL)

# Gneezy y Rustichini (2000), «A Fine Is a Price», Journal of Legal Studies: guarderías de Haifa; con multa los retrasos
# casi se duplicaron y no bajaron al quitarla.
add(75, "dilema-la-multa", "Multa", "house", "siempre llega tarde",
    "Llegar tarde a recoger a tu hijo ahora cuesta tres euros de multa. ¿Llegarías más tarde o menos?",
    "Lo lógico: menos. Nadie quiere pagar.",
    "Pero antes llegar tarde te hacía sentir mal con la profesora. Ahora solo es un precio.",
    B1,
    "Unas guarderías de Israel lo probaron. Con la multa, los padres que llegaban tarde casi se duplicaron.",
    "¿Y cuando quitaron la multa?",
    "Siguieron llegando tarde. La culpa, una vez que le pones precio, ya no vuelve.",
    dict(g=S(hero="shock", hx=300, els=[Cd("💶 Multa: *3 €*", k="multa", y=650), P("⏰", 860, 1000, 1.0, k="tarde", anim="shake"), P("🧒", 780, 1350, 1.1, k="hijo")]),
         r=S("dark", "idle", 540, els=[Cd("🧮 Lo lógico: *MENOS*", k="menos", y=700)]),
         e=S("blue", "none", els=[Cmp(("😳", "ANTES: CULPA"), ("🏷️", "AHORA: PRECIO"), win="r", k="antes", k2="precio")]),
         d=S("blue", "none", els=[Cd("🏫 Guarderías de *ISRAEL*", k="israel", y=650), P("🏫", 540, 1100, 1.6, k="guarderías", anim="float"), Big("×2 ⏰", k="multa", y=1500, size=200, color="red")]),
         b2=S("dark", "think", 380, els=[P("💶", 800, 1300, 1.2, anim="shake")]),
         t=S(hero="point", els=[Cd("🏷️ Culpa con precio: *NO VUELVE*", k="vuelve", bg="green"), P("⏰", 790, 1300, 1.1, k="tarde")])), **DIL)

# ---------------------------------------------------------------- HISTORIAS INCREÍBLES (76–79) · estilo 3D de la melaza
# Solo se usan el guion y la voz (lines/voice de lote.py); la animación va en proyecto/src/videos/historia3d/.
HIS = dict(follow="Sígueme si quieres más historias.", h3d=True)
add(76, "rio-de-whisky", "Whisky", "street", "se bebería hasta el agua de los charcos",
    "En mil ochocientos setenta y cinco, un río de whisky ardiendo corrió por las calles de Dublín.",
    "Y no es una leyenda: salió de un almacén con miles de barriles.",
    "El almacén se incendió, los barriles reventaron y el whisky en llamas bajó por las calles como lava, quemando todo a su paso.",
    B1,
    "Murieron trece personas… y ninguna por el fuego. Todas por beberse el whisky de la calle, con gorros, zapatos o las manos.",
    "¿Y cómo lo pararon los bomberos?",
    "Con agua no se podía, así que lo frenaron con barreras de arena y de estiércol.", {}, **HIS)
add(77, "plaga-del-baile", "Baile", "street", "no para de bailar en las bodas",
    "En mil quinientos dieciocho, cientos de personas se pusieron a bailar en la calle… y no podían parar.",
    "Todo empezó con una sola mujer, que salió a bailar sola y siguió durante días.",
    "En una semana ya eran decenas. En un mes, según las crónicas, cerca de cuatrocientas. Bailaban hasta desplomarse.",
    B1,
    "Los médicos de la ciudad recetaron… más baile. Contrataron músicos y montaron un escenario para que se les pasara bailando.",
    "¿Y funcionó?",
    "Al revés: se apuntó todavía más gente. Hoy se cree que fue histeria colectiva, en un año de hambre y miedo.", {}, **HIS)
add(78, "epidemia-de-risa", "Risa", "street", "se ríe en los momentos más serios",
    "En mil novecientos sesenta y dos, un ataque de risa obligó a cerrar catorce colegios.",
    "Empezó en un internado de chicas en Tanzania: tres alumnas se echaron a reír y no podían parar.",
    "En pocas semanas, la risa contagió a casi cien alumnas. Duraba horas, y venía con llantos y desmayos. Cerraron el colegio.",
    B1,
    "Las alumnas volvieron a sus pueblos… y se llevaron la risa. Acabó afectando a unas mil personas y duró meses.",
    "¿Y qué la provocaba?",
    "Ningún virus. Los médicos creen que fue el estrés: el cuerpo lo soltó todo de golpe, en forma de risa. Y la risa se contagia.", {}, **HIS)
add(79, "el-ano-sin-verano", "Verano", "street", "dice que el tiempo está loco este año",
    "En mil ochocientos dieciséis nevó en pleno junio… y de ahí salieron Frankenstein y la bicicleta.",
    "Todo por un volcán: el Tambora, en Indonesia, la mayor erupción de la historia moderna.",
    "Su ceniza tapó el sol de medio mundo. Se perdieron las cosechas, hubo hambre, y el verano nunca llegó.",
    B1,
    "Encerrada en una casa en Suiza por la lluvia, una chica de dieciocho años, Mary Shelley, se aburría. Hicieron un concurso de historias de miedo… y escribió Frankenstein.",
    "¿Y la bicicleta?",
    "Sin cosechas, los caballos morían de hambre. Al año siguiente, un alemán inventó una máquina para moverse sin caballo: la abuela de la bicicleta.", {}, **HIS)
add(80, "el-gran-hedor", "Hedor", "street", "deja el baño oliendo a guerra",
    "En mil ochocientos cincuenta y ocho, Londres olía tan mal que el Parlamento casi tuvo que huir.",
    "Era el río Támesis: toda la ciudad tiraba allí sus aguas sucias.",
    "Llegó un verano de calor brutal, el río se coció al sol y el olor llenó la ciudad entera. Lo llamaron el Gran Hedor.",
    B1,
    "Los diputados empaparon las cortinas del Parlamento en cal para poder respirar. Y como ahora el olor les llegaba a ellos… aprobaron la ley en solo dieciocho días.",
    "¿Y qué hicieron con el río?",
    "Construir más de mil ochocientos kilómetros de alcantarillas. Y Londres las sigue usando hoy.", {}, **HIS)
add(81, "la-guerra-del-cerdo", "Cerdo", "street", "se pelea por la última patata frita",
    "En mil ochocientos cincuenta y nueve, Estados Unidos y el Reino Unido casi entran en guerra… por un cerdo.",
    "Un granjero americano pilló a un cerdo inglés comiéndose sus patatas, y le pegó un tiro.",
    "La isla la reclamaban los dos países. El dueño del cerdo pidió justicia, los ánimos se calentaron y cada país mandó soldados, cañones y barcos de guerra.",
    B1,
    "Había cientos de soldados frente a frente… y el almirante inglés se negó a disparar. Dijo que no iba a meter a dos grandes naciones en una guerra por un cerdo.",
    "¿Y de quién fue la isla?",
    "Los dos ejércitos la compartieron doce años, en paz. Al final la decidió el emperador de Alemania, como árbitro. La única víctima fue el cerdo.", {}, **HIS)
add(82, "la-lluvia-de-carne", "Carne", "street", "se come cualquier cosa que encuentra en la nevera",
    "En mil ochocientos setenta y seis, en Kentucky, llovió carne del cielo.",
    "Una mujer estaba en su granja cuando empezaron a caer trozos de carne cruda, como copos de nieve.",
    "Cubrieron el campo. Algunos trozos eran del tamaño de una mano, y el cielo estaba completamente despejado.",
    B1,
    "Dos vecinos la probaron. Dijeron que sabía a cordero… o a venado.",
    "¿Y de dónde salió?",
    "La explicación más aceptada: una bandada de buitres que vomitó todos a la vez al echar a volar. Esos dos vecinos se comieron un vómito de buitre.", {}, **HIS)
add(83, "el-juicio-al-papa-muerto", "Papa", "street", "sigue discutiendo de cosas que pasaron hace años",
    "En el año ochocientos noventa y siete, un papa llevó a juicio a otro papa… que llevaba meses muerto.",
    "El papa Esteban Sexto mandó desenterrar a su antecesor, Formoso.",
    "Lo vistieron con sus ropas de papa, lo sentaron en un trono y lo acusaron delante de un tribunal. Por él contestaba un diácono, escondido detrás.",
    B1,
    "Lo declararon culpable. Le cortaron los tres dedos con los que bendecía y tiraron el cadáver al río Tíber.",
    "¿Y qué le pasó al papa que lo juzgó?",
    "Roma se indignó tanto que ese mismo año lo encarcelaron… y acabó estrangulado.", {}, **HIS)
add(84, "dos-bombas-atomicas", "Bombas", "street", "siempre dice que tiene la peor suerte del mundo",
    "Un hombre sobrevivió a la bomba atómica de Hiroshima… y tres días después, a la de Nagasaki.",
    "Se llamaba Tsutomu Yamaguchi, y estaba en Hiroshima por un viaje de trabajo.",
    "La bomba le cayó a unos tres kilómetros. Con quemaduras y medio sordo, cogió un tren de vuelta a su casa… en Nagasaki.",
    B1,
    "El nueve de agosto fue a la oficina vendado, y le estaba contando a su jefe lo de Hiroshima… cuando vio el mismo destello por la ventana.",
    "¿Y qué fue de él?",
    "Vivió hasta los noventa y tres años, y dedicó su vida a pedir que nunca más se usaran esas bombas.", {}, **HIS)
add(85, "vendio-la-torre-eiffel", "Eiffel", "street", "se cree todo lo que le dicen",
    "En mil novecientos veinticinco, un estafador vendió la Torre Eiffel… dos veces.",
    "Se llamaba Victor Lustig, y se hizo pasar por un alto cargo del Gobierno francés.",
    "Reunió en secreto a varios chatarreros, les dijo que la torre costaba demasiado de mantener y que se iba a vender como chatarra. Uno picó y le pagó.",
    B1,
    "El comprador no lo denunció: le daba demasiada vergüenza contar que lo habían engañado así.",
    "¿Y qué hizo Lustig?",
    "Volvió a París… e intentó venderla otra vez. Ese segundo comprador sí fue a la policía, pero Lustig escapó.", {}, **HIS)

# ---------------------------------------------------------------- ESTILO «GLOW» (ilustración con degradados y brillo)
add(86, "por-que-se-pone-la-piel-de-gallina", "Gallina", "dark", "se emociona con cualquier canción",
    "¿Por qué se te pone la piel de gallina?",
    "Es un truco de cuando tus antepasados estaban cubiertos de pelo.",
    "Cada pelo tiene un músculo diminuto en la raíz. Con el frío, se encoge, pone el pelo de punta y la piel de alrededor sube. Con mucho pelo, eso atrapa aire caliente… como un abrigo.",
    B1,
    "Con el miedo pasa lo mismo: un gato asustado se eriza para parecer más grande. A ti solo te quedan los granitos.",
    "¿Y te sirve para algo hoy?",
    "En ratones, sí: un estudio de Harvard vio que ese mismo músculo ayuda a que les crezca pelo nuevo cuando hace frío.", {})
add(87, "por-que-salen-canas", "Canas", "dark", "dice que sus canas son culpa tuya",
    "¿Por qué te salen canas?",
    "Porque tu pelo se queda sin pintura.",
    "En la raíz de cada pelo hay unas células que fabrican el color: la melanina. Con los años se van agotando… y el pelo nuevo sale sin color.",
    B1,
    "Una cana no es gris: es blanca. Parece gris porque se mezcla con los pelos que aún tienen color.",
    "¿Y el estrés de verdad te pone canas?",
    "En ratones, sí: un estudio de Harvard vio que el estrés agota esas células en pocas semanas. Y en personas, otro estudio encontró canas que recuperaban el color al bajar el estrés.", {})
add(88, "por-que-tienes-huellas-dactilares", "Huellas", "dark", "lo toca todo con los dedos",
    "¿Por qué tienes huellas dactilares?",
    "Para sentir mejor lo que tocas.",
    "Cuando deslizas el dedo, esas rayitas vibran y amplifican lo que rozas. Así los nervios de debajo notan hasta la textura más fina.",
    B1,
    "Se forman antes de nacer, y ni los gemelos idénticos las tienen iguales.",
    "¿Y somos los únicos?",
    "No: los koalas tienen huellas casi idénticas a las nuestras. Tanto, que podrían confundir a la policía.", {})
