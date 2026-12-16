import React from 'react';
import { Language } from '../types';

export const historyData: Record<string, Partial<Record<Language, React.ReactNode>>> = {
  dominio: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">1. Origini e "The Devil's Plan"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Il Format Televisivo:</span> Le radici concettuali di questa specifica iterazione affondano nel celebre reality show sudcoreano di giochi d'ingegno <em>The Devil's Plan</em> (ideato dal geniale produttore Jung Jong-yeon e distribuito a livello globale da Netflix nel 2023).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Il "Nine Millions Game":</span> All'interno della serie, il "Nine Millions Game" ha ipnotizzato milioni di spettatori per la sua brutale semplicità: una griglia dove i giocatori posizionano muri per circoscrivere territori e reclamarli. Quella sfida ha dimostrato quanto una regola minimale possa generare una tensione psicologica devastante.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">2. Il Gioco e Filogenesi Astratta</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Wall Go AI fonde due grandi filosofie del gioco astratto:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La Filosofia del Go (Baduk):</span> Il principio per cui il territorio non è un possesso predeterminato, ma uno spazio vuoto che prende vita e valore solo quando viene circondato e difeso con confini sicuri.
            </li>
            <li>
              <span className="text-white block mb-1">L'Anima di Dots and Boxes:</span> Il meccanismo millimetrico della chiusura: posizionare segmenti che l'avversario può sfruttare per sigillare l'area prima di te, costringendo a calcoli continui sulla parità delle mosse.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">3. Curiosità Pop Culturali</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            La Corea del Sud è la culla mondiale dei giochi di mente televisivi: prima di <em>The Devil's Plan</em>, format come <em>The Genius</em> avevano già dimostrato che le sfide puramente logiche e astratte possono diventare fenomeni pop capaci di incollare agli schermi milioni di persone.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Wall Go AI ne raccoglie l'eredità: un'arena senza dadi né fortuna, dove la vittoria appartiene unicamente a chi sa vedere il confine prima che venga tracciato.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-emerald-500/20">
          <h3 className="text-sm font-black text-emerald-400 uppercase mb-2 tracking-wider">4. Wall Go II ("The Devil's Plan" — Stagione 3)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3">
            Con la terza stagione di <em>The Devil's Plan</em> (<em>Dead Again</em>), il gioco si è evoluto nella spettacolare variante <span className="text-white">Wall Go II</span>, pensata per spezzare le aperture simmetriche e alzare ulteriormente la profondità tattica.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2.5">
            <li>
              <span className="text-white">Pedine Asimmetriche (■ vs ●):</span> Le pedine <span className="text-white">Quadrate (■)</span> avanzano di 1 o 2 caselle solo in linea retta (senza svoltare), mentre le pedine <span className="text-white">Rotonde (●)</span> si muovono di 1 passo ortogonale con la possibilità di svoltare a 90° per un secondo passo (ma mai 2 passi dritti).
            </li>
            <li>
              <span className="text-white">Movimento Obbligatorio:</span> Non è più consentito restare fermi sul posto (mossa 0) per piazzare muri in difesa passiva: ogni turno impone di muovere realmente una pedina.
            </li>
            <li>
              <span className="text-white">Wallbreaker sul Percorso:</span> Il martello monouso può abbattere un muro direttamente lungo la traiettoria della pedina mentre la si muove, aprendo irruzioni a sorpresa nei territori avversari.
            </li>
            <li>
              <span className="text-white">Spareggio "Stanza più Grande":</span> In caso di parità nel punteggio totale, vince chi ha recintato il singolo territorio contiguo più vasto.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">1. Origins &amp; "The Devil's Plan"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">The Brain Survival Phenomenon:</span> The conceptual inspiration traces directly to the acclaimed South Korean reality mind game show <em>The Devil's Plan</em>, masterminded by producer Jung Jong-yeon and broadcast globally on Netflix in 2023.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">The "Nine Millions Game":</span> In the show, the "Nine Millions Game" mesmerized global audiences with its razor-sharp premise: placing wall segments on a grid to enclose and claim spatial territory, illustrating how minimal rules unleash ferocious tactical duels.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">2. Abstract Lineage &amp; Heritage</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Wall Go AI harmonizes two venerable pillars of combinatorial design:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">The Essence of Go (Baduk):</span> Empty space holds zero intrinsic ownership until securely enclosed and garrisoned by solid boundaries.
            </li>
            <li>
              <span className="text-white block mb-1">The Razor Edge of Dots and Boxes:</span> The unforgiving tension of wall placement, where laying the third border gives your rival the chance to snap up the territory.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">3. Pop Culture &amp; Mind Arenas</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            South Korea stands as the global capital of competitive intellectual reality shows. Preceded by cult classics like <em>The Genius</em>, these mental battlefields proved pure abstract logic can electrify mainstream audiences.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Wall Go AI carries forward that ethos: no dice, zero RNG, where triumph rewards those who perceive the territorial boundary before the final wall falls into place.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-emerald-500/20">
          <h3 className="text-sm font-black text-emerald-400 uppercase mb-2 tracking-wider">4. Wall Go II ("The Devil's Plan" — Season 3)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3">
            In Season 3 of <em>The Devil's Plan</em> (<em>Dead Again</em>), the format evolved into <span className="text-white">Wall Go II</span>, engineered to break symmetrical openings and dramatically raise tactical sharpness.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2.5">
            <li>
              <span className="text-white">Asymmetric Pieces (■ vs ●):</span> <span className="text-white">Square (■)</span> pieces dash 1 or 2 cells in a straight orthogonal line (no turns), whereas <span className="text-white">Round (●)</span> pieces step 1 cell orthogonally with an optional 90° turn for a 2nd step (never 2 cells straight).
            </li>
            <li>
              <span className="text-white">Mandatory Movement:</span> Staying put (0-move) to wall passively is forbidden — every turn demands committing to a real move.
            </li>
            <li>
              <span className="text-white">Path-Based Wallbreaker:</span> The single-use hammer can smash an existing wall directly along a piece's movement path, enabling dramatic breaches into rival strongholds.
            </li>
            <li>
              <span className="text-white">Largest Room Tie-Breaker:</span> If total territory scores end tied, victory goes to the player holding the single largest contiguous enclosed area.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">1. Orígenes y "The Devil's Plan"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">El Formato Televisivo:</span> Las raíces conceptuales de esta propuesta se inspiran directamente en el aclamado reality de supervivencia mental surcoreano <em>The Devil's Plan</em>, ideado por el prodigioso productor Jung Jong-yeon y estrenado mundialmente en Netflix en 2023.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">El "Nine Millions Game":</span> En el concurso, el célebre "Juego de los Nueve Millones" cautivó a millones de espectadores por su elegante contundencia: colocar muros sobre una cuadrícula para cercar parcelas de terreno y reclamarlas, demostrando que unas reglas mínimas desatan una tensión colosal.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">2. Linaje Abstracto y Filosofía de Juego</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Wall Go AI fusiona con maestría dos grandes escuelas del pensamiento lúdico:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La Filosofía del Go (Baduk):</span> El territorio no pertenece a nadie por defecto; nace y cobra vida únicamente cuando es rodeado y defendido con fronteras herméticas.
            </li>
            <li>
              <span className="text-white block mb-1">El Vértigo de Dots and Boxes:</span> La tensión milimétrica del cerramiento: situar un muro que el rival pueda aprovechar para cerrar la casilla antes que tú, obligando a calcular la paridad con máxima frialdad.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">3. Fenómeno Pop y Duelos Mentales</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Corea del Sur es el epicentro internacional de los concursos de agilidad mental. Formatos míticos como <em>The Genius</em> ya demostraron que los duelos de pura lógica fascinan al gran público mundial.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Wall Go AI recoge ese legado: sin dados ni azar, la victoria corona a quien visualiza el perímetro antes de que se coloque la última barrera.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-emerald-500/20">
          <h3 className="text-sm font-black text-emerald-400 uppercase mb-2 tracking-wider">4. Wall Go II ("The Devil's Plan" — Temporada 3)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3">
            Con la tercera temporada de <em>The Devil's Plan</em> (<em>Dead Again</em>), el juego evolucionó hacia <span className="text-white">Wall Go II</span>, diseñado para romper aperturas simétricas y multiplicar la tensión táctica.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2.5">
            <li>
              <span className="text-white">Piezas Asimétricas (■ vs ●):</span> Las piezas <span className="text-white">Cuadradas (■)</span> avanzan 1 o 2 casillas solo en línea recta (sin girar), mientras que las <span className="text-white">Redondas (●)</span> avanzan 1 paso ortogonal pudiendo girar 90° en un segundo paso (nunca 2 pasos rectos).
            </li>
            <li>
              <span className="text-white">Movimiento Obligatorio:</span> Quedarse quieto en la misma casilla (movimiento 0) queda prohibido: en cada turno debes mover obligatoriamente una pieza.
            </li>
            <li>
              <span className="text-white">Wallbreaker en Ruta:</span> El martillo de un solo uso puede derribar un muro directamente a lo largo del recorrido de tu pieza, abriendo brechas sorpresa en el territorio rival.
            </li>
            <li>
              <span className="text-white">Desempate por Sala Mayor:</span> En caso de empate en puntos totales, gana quien haya cercado la mayor zona continua individual.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">1. Origines et "The Devil's Plan"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Le Format Télévisé :</span> L'inspiration conceptuelle puise dans la téléréalité sud-coréenne de haute stratégie mentale <em>The Devil's Plan</em>, orchestrée par Jung Jong-yeon et diffusée mondialement sur Netflix en 2023.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Le "Nine Millions Game" :</span> Dans l'émission, ce duel fascina des millions de spectateurs : ériger des murs pour encercler des territoires et les revendiquer avec une règle d'une redoutable pureté.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">2. Héritage des Grands Classiques</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Wall Go AI fait converger deux piliers du jeu abstrait :
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">L'Âme du Go (Baduk) :</span> Le territoire vide ne prend de valeur que lorsqu'il est ceinturé et consolidé par des frontières inexpugnables.
            </li>
            <li>
              <span className="text-white block mb-1">La Précision de La Pipopipette :</span> La tension chirurgicale où chaque segment posé risque d'offrir la boîte finale à l'adversaire.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">3. Culture Pop et Combats Cérébraux</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            La Corée du Sud règne sur les compétitions d'intellect télévisuelles. Dès <em>The Genius</em>, ces joutes ont prouvé que la logique pure peut devenir un spectacle haletant.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Wall Go AI en perpétue l'esprit : sans chance ni dés, la victoire appartient à celui qui perçoit le tracé avant la pose de l'ultime rempart.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-emerald-500/20">
          <h3 className="text-sm font-black text-emerald-400 uppercase mb-2 tracking-wider">4. Wall Go II ("The Devil's Plan" — Saison 3)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3">
            Avec la saison 3 de <em>The Devil's Plan</em> (<em>Dead Again</em>), le duel a évolué en <span className="text-white">Wall Go II</span>, pensé pour briser les ouvertures symétriques et intensifier la profondeur tactique.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2.5">
            <li>
              <span className="text-white">Pions Asymétriques (■ vs ●) :</span> Les pions <span className="text-white">Carrés (■)</span> avancent de 1 ou 2 cases uniquement en ligne droite (sans virage), tandis que les pions <span className="text-white">Ronds (●)</span> font 1 pas orthogonal avec virage optionnel à 90° pour un 2e pas (jamais 2 pas tout droit).
            </li>
            <li>
              <span className="text-white">Mouvement Obligatoire :</span> Rester sur place (mouvement 0) est interdit — chaque tour impose un déplacement réel.
            </li>
            <li>
              <span className="text-white">Wallbreaker sur le Trajet :</span> Le marteau à usage unique peut briser un mur directement sur la trajectoire du pion, permettant des percées fulgurantes dans les zones adverses.
            </li>
            <li>
              <span className="text-white">Départage « Plus Grande Salle » :</span> En cas d'égalité au score total, la victoire revient au joueur possédant le plus vaste territoire contigu unique.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">1. Ursprünge und "The Devil's Plan"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Die TV-Vorlage:</span> Die konzeptionelle Idee entspringt der südkoreanischen Netflix-Erfolgsshow <em>The Devil's Plan</em> (2023) von Erfolgsproduzent Jung Jong-yeon.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Das „Nine Millions Game“:</span> In der Show begeisterte dieses Spiel durch seine Eleganz: Wände auf einem Gitter setzen, um Raum abzustecken und einzunehmen.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">2. Abstrakte Genese</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Wall Go AI verschmilzt zwei Denkschulen:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Die Philosophie des Go (Baduk):</span> Territorium entsteht erst dann, wenn leerer Raum durch lückenlose Grenzen gesichert wird.
            </li>
            <li>
              <span className="text-white block mb-1">Die Schärfe von Kästchenziehen:</span> Die Gratwanderung, bei der jede Kante dem Gegner den finalen Abschluss servieren kann.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-blue-400 uppercase mb-2 tracking-wider">3. Geistiges Kräftemessen</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Südkorea etablierte mit Shows wie <em>The Genius</em>, dass reine Logikduelle ein weltweites Millionenpublikum in Atem halten können.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Wall Go AI führt dieses Erbe fort: frei von Würfeln, triumphiert, wer die Grenze sieht, bevor sie gebaut wird.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-emerald-500/20">
          <h3 className="text-sm font-black text-emerald-400 uppercase mb-2 tracking-wider">4. Wall Go II („The Devil's Plan“ — Staffel 3)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3">
            In Staffel 3 von <em>The Devil's Plan</em> (<em>Dead Again</em>) entwickelte sich der Klassiker zu <span className="text-white">Wall Go II</span> weiter, um symmetrische Eröffnungen aufzubrechen und die taktische Schärfe zu erhöhen.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2.5">
            <li>
              <span className="text-white">Asymmetrische Figuren (■ vs ●):</span> <span className="text-white">Quadratische (■)</span> Figuren ziehen 1 oder 2 Felder streng geradeaus (ohne Abbiegen), während <span className="text-white">Runde (●)</span> Figuren 1 Feld orthogonal ziehen und optional um 90° für einen zweiten Schritt abbiegen (nie 2 Felder geradeaus).
            </li>
            <li>
              <span className="text-white">Zugzwang (Kein Stehenbleiben):</span> Das Verharren auf demselben Feld (0-Zug) ist verboten — in jedem Zug muss eine Figur tatsächlich bewegt werden.
            </li>
            <li>
              <span className="text-white">Pfad-Wallbreaker:</span> Der einmalige Hammer kann eine bestehende Mauer direkt entlang der Zugbahn durchbrechen und überraschende Einbrüche in gegnerische Gebiete ermöglichen.
            </li>
            <li>
              <span className="text-white">Tie-Breaker „Größter Raum“:</span> Bei Punktgleichstand gewinnt der Spieler mit dem größten einzelnen zusammenhängenden umschlossenen Gebiet.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  yinsh: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Il "Paradosso del Vincitore" (La Meccanica del Catch-Up)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Nelle scuole di game design, YINSH viene spesso studiato per la sua rivoluzionaria meccanica di bilanciamento automatico.
            In molti giochi di strategia (come gli Scacchi o la Dama), chi passa in vantaggio tende a diventare sempre più forte, schiacciando l'avversario (il cosiddetto <i>effetto runaway leader</i>).
            <br/><br/>
            In YINSH accade l'esatto contrario: per fare un punto devi rimuovere un tuo anello dal tabellone. Questo significa che più ti avvicini alla vittoria, più ti indebolisci, perché avrai meno pezzi per muoverti, bloccare l'avversario e attaccare. Questa intuizione di Kris Burm fa sì che le partite siano costantemente tese e che i ribaltamenti di fronte all'ultimo secondo siano la norma.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Il Mistero della Numerazione nel Progetto GIPF</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            YINSH fa parte del Progetto GIPF, una serie di giochi astratti acclamati in tutto il mondo. Ma la sua cronologia ha una storia bizzarra: YINSH è stato pubblicato nel 2003 come quinto gioco della serie.
            <br/><br/>
            Al momento dell'uscita, l'autore Kris Burm dichiarò che, nella sua mente, YINSH doveva essere considerato idealmente il sesto e ultimo gioco della saga, e che il capitolo successivo (PÜNCT) sarebbe stato logicamente il quinto.
            Il progetto doveva concludersi lì, ma i piani sono saltati nel 2017 quando Burm, sorpreso dal continuo successo della serie, ha deciso di rompere la tradizione e pubblicare un settimo gioco, LYNGK.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. L'ispirazione d'infanzia dell'autore</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Kris Burm ha raccontato che l'idea alla base dell'intero Progetto GIPF (giochi interconnessi in cui un gioco può "influenzare" l'altro tramite dei pezzi speciali chiamati Potenziali) è nata dai ricordi d'infanzia con suo fratello.
            <br/><br/>
            Quando erano piccoli, giocavano a dei piccoli "giochi secondari" durante la giornata: chi vinceva questi minigiochi guadagnava il diritto di lanciare dei dadi extra per far muovere le proprie macchinine in un circuito principale. Da questa idea di "giochi dentro i giochi" è nata la struttura profonda della sua intera saga di astratti.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">4. Un Tabellone senza linee orizzontali</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            A prima vista, il tabellone di YINSH a forma di stella a sei punte sembra una normale griglia geometrica. In realtà, nasconde una particolarità che manda in crisi i principianti: non esistono linee orizzontali.
            <br/><br/>
            Le intersezioni si sviluppano solo lungo diagonali e linee verticali. Questo significa che non puoi attaccare o difendere lateralmente in linea retta; un dettaglio geometrico che costringe i giocatori di scacchi o di filetto a riprogrammare completamente il proprio modo di visualizzare lo spazio e le traiettorie di blocco.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">5. Il "Bug" mai scritto nel regolamento</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Esiste una situazione limite rarissima in YINSH che non era stata prevista nel regolamento ufficiale cartaceo: cosa succede se un giocatore si ritrova con tutti i suoi anelli completamente bloccati (circondati da altri anelli) e non può effettuare nessuna mossa legale?
            <br/><br/>
            Interpellato via mail da una community di giocatori accaniti, Kris Burm ha dovuto rilasciare una "patch" verbale ufficiale: in quel caso specifico, il giocatore è obbligato a passare il turno finché non si libera almeno uno spazio di movimento.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">6. Il Re degli Astratti su Board Game Arena</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Nonostante sia nato come gioco fisico con splendidi materiali in bachelite (molto apprezzati per il "clack" soddisfacente quando si capovolgono i marker), YINSH ha vissuto una seconda giovinezza digitale. È stato recentemente integrato sulla nota piattaforma online Board Game Arena (entrando prima in beta pubblica e poi diventando stabile), permettendo ad appassionati di tutto il mondo di sfidarsi in modalità competitiva ed Elo a distanza di oltre vent'anni dalla sua creazione.
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. The "Winner's Paradox" (Catch-Up Mechanic)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In game design schools, YINSH is often studied for its revolutionary auto-balancing mechanic. In many strategy games (like Chess or Checkers), the player taking the lead tends to become increasingly stronger (the "runaway leader" effect).
            <br/><br/>
            In YINSH, the exact opposite happens. To score a point, you must remove a ring from the board. This means the closer you get to victory, the weaker your board presence becomes, as you have fewer pieces to move, block, and attack. This makes the game consistently tense, often leading to last-second turnarounds.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. The GIPF Project Numbering Mystery</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            YINSH is part of the world-acclaimed GIPF Project series, released in 2003 as the fifth game. Yet, its timeline has a bizarre history.
            <br/><br/>
            Upon its release, creator Kris Burm stated that YINSH was ideally the sixth and final game of the saga, and the next release (PÜNCT) would logically be the fifth. However, plans changed in 2017 when Burm, surprised by the continuing success, broke tradition and published a seventh game, LYNGK.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. The Author's Childhood Inspiration</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Kris Burm explained that the foundation for the interconnected GIPF Project (where one game can influence another via special "Potential" pieces) arose from childhood memories with his brother.
            <br/><br/>
            As kids, they would play small side-games; the winner earned the right to roll extra dice to advance toy cars in a main racing game. This "games within games" structure birthed the deep framework of the abstract saga.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">4. A Board with No Horizontal Lines</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            At first glance, the six-pointed star-shaped board looks like a standard geometric grid. But it hides a detail that confuses beginners: there are no horizontal lines. 
            <br/><br/>
            Intersections only align along verticals and diagonals. You cannot attack or defend sideways in a straight line, forcing chess and tic-tac-toe players to completely reprogram how they visualize space and blocking trajectories.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">5. The Unwritten "Bug"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            There's an extreme edge-case not covered in the original physical rulebook: what if a player has all their rings completely surrounded and cannot make any legal move?
            <br/><br/>
            When questioned by hardcore players online, Kris Burm released a verbal "patch": in that specific case, the player is forced to pass their turn until at least one movement space becomes available.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">6. Abstract King on Board Game Arena</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Despite originating as a physical tactile game with beautiful bakelite pieces (loved for the satisfying "clack" when flipped), YINSH has lived a second digital life. It has been integrated into the popular online platform Board Game Arena, allowing enthusiasts worldwide to compete in Elo ranking over twenty years after its creation.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Le "Paradoxe du Gagnant" (Mécanique de Rattrapage)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Dans les écoles de conception de jeux, YINSH est souvent étudié pour sa mécanique d'auto-équilibrage révolutionnaire. Dans de nombreux jeux de stratégie (comme les échecs ou les dames), le joueur qui prend la tête a tendance à devenir de plus en plus fort (l'effet du "leader fugitif").
            <br/><br/>
            Dans YINSH, c'est exactement l'inverse qui se produit. Pour marquer un point, vous devez retirer un anneau du plateau. Cela signifie que plus vous vous approchez de la victoire, plus votre présence sur le plateau devient faible, car vous avez moins de pièces pour vous déplacer, bloquer et attaquer. Cela rend le jeu constamment tendu, conduisant souvent à des retournements de situation de dernière seconde.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Le Mystère de la Numérotation du Projet GIPF</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            YINSH fait partie de la série mondialement reconnue du Projet GIPF, publiée en 2003 comme le cinquième jeu. Pourtant, sa chronologie a une histoire bizarre.
            <br/><br/>
            Lors de sa sortie, le créateur Kris Burm a déclaré que YINSH était idéalement le sixième et dernier jeu de la saga, et que la sortie suivante (PÜNCT) serait logiquement la cinquième. Cependant, les plans ont changé en 2017 lorsque Burm a rompu la tradition et publié un septième jeu, LYNGK.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. L'Inspiration d'Enfance de l'Auteur</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Kris Burm a expliqué que la fondation du Projet GIPF interconnecté est née de souvenirs d'enfance avec son frère.
            <br/><br/>
            Enfants, ils jouaient à de petits jeux secondaires ; le gagnant gagnait le droit de lancer des dés supplémentaires pour faire avancer des voitures miniatures dans un jeu de course principal. Cette structure de "jeux dans les jeux" a donné naissance au cadre profond de la saga abstraite.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">4. Un Plateau Sans Lignes Horizontales</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            À première vue, le plateau en forme d'étoile à six branches ressemble à une grille géométrique standard. Mais il cache un détail qui déconcerte les débutants : il n'y a pas de lignes horizontales.
            <br/><br/>
            Les intersections ne s'alignent que le long des verticales et des diagonales. Vous ne pouvez pas attaquer ou défendre latéralement en ligne droite, ce qui oblige les joueurs d'échecs et de morpion à reprogrammer complètement leur façon de visualiser l'espace et de bloquer les trajectoires.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">5. Le "Bug" Non Écrit</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Il existe un cas extrême qui n'est pas couvert par le livret de règles physique original : que se passe-t-il si un joueur a tous ses anneaux complètement entourés et ne peut effectuer aucun mouvement légal ?
            <br/><br/>
            Interrogé par des joueurs acharnés en ligne, Kris Burm a publié un "patch" verbal : dans ce cas précis, le joueur est obligé de passer son tour jusqu'à ce qu'au moins un espace de mouvement devienne disponible.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">6. Le Roi des Abstraits sur Board Game Arena</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Bien qu'il soit né comme un jeu physique tactile avec de belles pièces en bakélite, YINSH a vécu une seconde vie numérique. Il a été intégré à la plateforme en ligne Board Game Arena, permettant aux passionnés du monde entier de concourir dans un classement Elo.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Das "Gewinner-Paradoxon"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In Game-Design-Schulen wird YINSH oft für seine revolutionäre Auto-Balancing-Mechanik studiert. In vielen Strategiespielen (wie Schach) wird der Spieler in Führung immer stärker.
            <br/><br/>
            In YINSH passiert genau das Gegenteil. Um einen Punkt zu erzielen, müssen Sie einen Ring vom Brett entfernen. Das bedeutet, je näher Sie dem Sieg kommen, desto schwächer wird Ihre Präsenz auf dem Brett. Dies macht das Spiel konstant spannend.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Das Mysterium der GIPF-Nummerierung</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            YINSH ist Teil der weltweit gefeierten GIPF-Projekt-Serie, die 2003 als fünftes Spiel veröffentlicht wurde.
            <br/><br/>
            Kris Burm erklärte, dass YINSH idealerweise das sechste und letzte Spiel der Saga sei und die nächste Veröffentlichung (PÜNCT) logischerweise die fünfte sein würde. Die Pläne änderten sich jedoch 2017, als Burm ein siebtes Spiel, LYNGK, veröffentlichte.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Die Kindheitsinspiration des Autors</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Kris Burm erklärte, dass die Grundlage für das vernetzte Projekt aus Kindheitserinnerungen mit seinem Bruder entstand.
            <br/><br/>
            Als Kinder spielten sie kleine Minispiele; der Gewinner durfte zusätzliche Würfel werfen, um Spielzeugautos voranzubringen. Diese "Spiele in Spielen"-Struktur inspirierte die Serie.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">4. Ein Brett ohne horizontale Linien</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Auf den ersten Blick sieht das Brett wie ein normales Raster aus. Aber es gibt keine horizontalen Linien.
            <br/><br/>
            Schnittpunkte richten sich nur vertikal und diagonal aus. Sie können nicht seitlich in einer geraden Linie angreifen, was Schachspieler zwingt, Raum völlig neu zu visualisieren.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">5. Der ungeschriebene "Bug"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Es gibt einen Extremfall, der im ursprünglichen Regelbuch fehlt: Was passiert, wenn alle Ringe eines Spielers umzingelt sind und er sich nicht bewegen kann?
            <br/><br/>
            Kris Burm veröffentlichte online einen "Patch": In diesem Fall muss der Spieler aussetzen, bis ein Feld frei wird.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">6. Der König der Abstrakten auf Board Game Arena</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Obwohl es als taktiles Spiel mit wunderschönen Bakelit-Figuren entstand, erlebte YINSH ein zweites digitales Leben auf Board Game Arena.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. La "Paradoja del Ganador"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            En el diseño de juegos, YINSH se estudia por su innovadora mecánica de equilibrio. En juegos como el ajedrez, quien va ganando se vuelve más fuerte.
            <br/><br/>
            En YINSH ocurre lo contrario. Para anotar, debes quitar un anillo del tablero, volviéndote más débil a medida que te acercas a la victoria. Esto mantiene una tensión constante.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. El Misterio de la Numeración del Proyecto GIPF</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            YINSH es parte de la aclamada serie del Proyecto GIPF, lanzada en 2003 como el quinto juego.
            <br/><br/>
            Sin embargo, su creador Kris Burm declaró que YINSH era originalmente el sexto y último juego. Los planes cambiaron en 2017 cuando sorprendió al mundo con un séptimo juego, LYNGK.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. La Inspiración de la Infancia</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Kris Burm explicó que los juegos interconectados surgieron de recuerdos de su infancia con su hermano.
            <br/><br/>
            Al ganar pequeños minijuegos, obtenían ventaja en un juego principal de carreras. Esta idea de "juegos dentro de juegos" formó la saga.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">4. Un Tablero Sin Líneas Horizontales</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Aunque parece una cuadrícula normal, el tablero de YINSH no tiene líneas horizontales.
            <br/><br/>
            Las intersecciones solo se alinean de forma vertical y diagonal. Esto obliga a los jugadores experimentados a reprogramar por completo su forma de visualizar el espacio.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">5. El "Error" No Escrito</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Hay un caso extremo que no está en el reglamento original: ¿qué pasa si todos tus anillos están atrapados y no puedes moverte?
            <br/><br/>
            Kris Burm tuvo que aclarar: en ese caso, pierdes turnos hasta que se libere un espacio.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">6. El Rey Digital</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Aunque destaca por sus imponentes piezas de baquelita física, YINSH ha revivido con fuerza en plataformas digitales como Board Game Arena.
          </p>
        </div>
      </div>
    )
  },
  abalone: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invenzione e Origini</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Autori:</span> Abalone è stato inventato nel 1987 (e pubblicato nel 1990) da Michel Lalet e Laurent Lévi. Ad oggi ha venduto oltre 4,5 milioni di copie in tutto il mondo diventando un classico moderno.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Il Significato del Nome</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Curiosità:</span> Il nome "Abalone" deriva da un gioco di parole. L'unione del prefisso latino <strong className="text-orange-300">"Ab"</strong> (che significa "mai") e della parola inglese <strong className="text-orange-300">"alone"</strong> (che significa "da solo"). Il concetto alla base è proprio quello di non rimanere mai soli e sopravvivere proteggendosi a vicenda in gruppo (come le pedine nel gioco).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Meccaniche Uniche</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Dinamismo Fisico:</span> Al contrario del tradizionale Go o degli scacchi, in Abalone i pezzi (sfere) si spingono fisicamente fuori dalla plancia.
            </li>
            <li>
              <span className="text-white block mb-1">Mente Games Olympiad:</span> Abalone è stabilmente uno dei giochi principali disputati alla Mind Sports Olympiad, un torneo internazionale dedicato ai giochi da tavolo in cui le abilità cognitive vengono messe alla prova.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invention and Origins</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creators:</span> Abalone was invented in 1987 (and published in 1990) by Michel Lalet and Laurent Lévi. To date, it has sold over 4.5 million copies worldwide, becoming a modern classic.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. The Meaning of the Name</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Trivia:</span> The name "Abalone" is a clever pun. It combines the Latin prefix <strong className="text-orange-300">"Ab"</strong> (meaning "never") with the English word <strong className="text-orange-300">"alone"</strong>. The core philosophy is to never be left alone and to survive by staying in a close formation (just like the marbles in the game).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Unique Mechanics</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Physical Dynamism:</span> Unlike traditional Go or Chess, in Abalone, pieces (marbles) physically push each other off the board's edge.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad:</span> Abalone has been a staple strategy game played at the international Mind Sports Olympiad, testing cognitive skills at the highest level.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invention et Origines</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Créateurs :</span> Abalone a été inventé en 1987 (et publié en 1990) par Michel Lalet et Laurent Lévi. À ce jour, il s'est vendu à plus de 4,5 millions d'exemplaires dans le monde, devenant un classique moderne.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. La signification du nom</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Anecdote :</span> Le nom "Abalone" vient d'un jeu de mots. L'union du préfixe latin <strong className="text-orange-300">"Ab"</strong> (qui signifie "jamais") et du mot anglais <strong className="text-orange-300">"alone"</strong> (qui signifie "seul"). Le concept de base est de ne jamais rester seul et de survivre en se protégeant mutuellement en groupe.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Mécaniques Uniques</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Dynamisme physique :</span> Contrairement au Go ou aux échecs, dans Abalone, les pièces se poussent physiquement hors du plateau.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad :</span> Abalone est régulièrement l'un des principaux jeux disputés aux Mind Sports Olympiad.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Erfindung und Ursprünge</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Autoren:</span> Abalone wurde 1987 erfunden und 1990 von Michel Lalet und Laurent Lévi veröffentlicht. Es hat sich weltweit über 4,5 Millionen Mal verkauft.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Die Bedeutung des Namens</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Wissenswertes:</span> Der Name "Abalone" entsteht aus der Kombination der lateinischen Vorsilbe <strong className="text-orange-300">"Ab"</strong> (niemals) und dem englischen Wort <strong className="text-orange-300">"alone"</strong> (allein). Hauptkonzept ist es, nie allein zu sein.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Einzigartige Mechanik</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Physische Dynamik:</span> Im Gegensatz zu Go oder Schach schieben sich die Spielsteine physisch vom Spielfeldrand.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad:</span> Abalone ist stets eines der Hauptspiele, die bei der Mind Sports Olympiad gespielt werden.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invención y Orígenes</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Autores:</span> Abalone fue inventado en 1987 y publicado en 1990 por Michel Lalet y Laurent Lévi. Hasta la fecha ha vendido más de 4,5 millones de copias.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. El Significado del Nombre</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Curiosidad:</span> El nombre "Abalone" es un juego de palabras. Es la unión del prefijo latino <strong className="text-orange-300">"Ab"</strong> (nunca) y la palabra en inglés <strong className="text-orange-300">"alone"</strong> (solo). El concepto básico es nunca estar solo.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Mecánicas Únicas</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Dinamismo Físico:</span> A diferencia del ajedrez tradicional, en Abalone las piezas se empujan físicamente.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad:</span> Abalone es a menudo uno de los principales juegos disputados en la Olimpiada de Deportes Mentales.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  amazons: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">1. Invenzione e Origini</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creatore:</span> Il gioco è stato inventato nel 1988 dall'ingegnere e compositore di scacchi argentino <strong className="text-purple-300">Walter Zamkauskas</strong> a Buenos Aires.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Diffusione mondiale:</span> La prima apparizione pubblica avvenne sulla rivista argentina di enigmistica <em>El Acertijo</em> nel 1992. Il gioco fu poi notato dai matematici e rapidamente tradotto e diffuso nelle comunità scacchistiche e logiche di tutto il mondo.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">2. Storia ed evoluzione nel mondo dell'AI</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Amazons è considerato uno dei banchi di prova più affascinanti per la teoria dei giochi combinatori. Il celebre matematico <strong className="text-purple-300">Elwyn Berlekamp</strong> ne studiò a fondo i finali di partita, dimostrando che i sottogiochi indipendenti si prestano magnificamente all'analisi dei numeri surreali.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Nelle competizioni internazionali delle Computer Olympiad, i motori di gioco per Amazons hanno fatto la storia della programmazione, passando dalle euristiche basate sulla mobilità agli avanzatissimi algoritmi Monte Carlo Tree Search (MCTS).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">3. Curiosità e fatti matematici interessanti</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La sterminata scelta di mosse:</span> Un turno consiste nel muovere un'Amazzone come la Donna negli scacchi e poi scagliare una freccia (sempre con traiettoria ortogonale o diagonale). All'apertura, un giocatore ha a disposizione ben 2.176 mosse legali distinte! (Per confronto, negli scacchi classici la mossa iniziale offre 20 opzioni).
            </li>
            <li>
              <span className="text-white block mb-1">Complessità bruta:</span> Lo spazio degli stati legali del tabellone è stimato a circa 10^112, surclassando gli scacchi (circa 10^43) e avvicinandosi alla maestosità combinatoria del Go.
            </li>
            <li>
              <span className="text-white block mb-1">Zero Casualità:</span> Nel gioco delle Amazzoni non esiste alcun fattore fortuna: ogni freccia scagliata modifica permanentemente la topologia della scacchiera fino all'isolamento finale dei territori.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">1. Invention and Origins</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creator:</span> Invented in 1988 by Argentine engineer and chess puzzle composer <strong className="text-purple-300">Walter Zamkauskas</strong> in Buenos Aires.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Global Discovery:</span> It debuted publicly in the Argentine puzzle journal <em>El Acertijo</em> in 1992, instantly captivating mathematicians and spreading worldwide across competitive abstract communities.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">2. History &amp; Combinatorial Game Theory</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Amazons is celebrated in combinatorial game theory. Renowned mathematician <strong className="text-purple-300">Elwyn Berlekamp</strong> analyzed its endgame decomposition, illustrating how isolated territories decompose elegantly into independent surreal number values.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In international Computer Olympiads, Amazons AI engines pioneered groundbreaking search techniques, migrating from mobility-driven evaluation to modern deep Monte Carlo Tree Search (MCTS).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">3. Astonishing Mathematical Trivia</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Staggering Opening Branching:</span> Moving as a Chess Queen and subsequently firing an impassable arrow yields a dizzying 2,176 distinct legal choices on the very first turn! (By contrast, classical chess offers just 20 opening choices).
            </li>
            <li>
              <span className="text-white block mb-1">State-Space Scale:</span> The state-space complexity is estimated at 10^112, dwarfing Chess (10^43) and challenging even modern supercomputers.
            </li>
            <li>
              <span className="text-white block mb-1">Absolute Determinism:</span> With zero hidden info or dice, every single arrow permanently reshapes board topology until players retreat into separate territorial realms.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">1. Invención y Orígenes</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creador:</span> Creado en 1988 por el talentoso ingeniero y compositor de ajedrez argentino <strong className="text-purple-300">Walter Zamkauskas</strong> en Buenos Aires.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Difusión internacional:</span> Su primera publicación oficial tuvo lugar en la revista argentina de enigmas y acertijos <em>El Acertijo</em> en 1992. Rápidamente fue descubierto por matemáticos internacionales y adoptado con fervor en el mundo del ajedrez y los juegos de lógica.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">2. Historia y Teoría de Juegos en la IA</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            El Juego de las Amazonas es una obra maestra de la Teoría de Juegos Combinatorios. El afamado matemático <strong className="text-purple-300">Elwyn Berlekamp</strong> estudió con minuciosidad sus finales de partida, demostrando cómo los territorios aislados encajan con la teoría de números surreales.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            En las Olimpiadas Informáticas internacionales (Computer Olympiad), los motores de Amazonas han servido de banco de pruebas crucial para el desarrollo de algoritmos de búsqueda heurística y árboles Monte Carlo (MCTS).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">3. Curiosidades y Magnitud Matemática</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Un Abanico Descomunal de Movimientos:</span> En cada turno la Amazona se desplaza como la Dama del ajedrez y acto seguido dispara una flecha bloqueante en línea recta. ¡En la primera jugada de la partida existen nada menos que 2.176 movimientos legales posibles! (Frente a los 20 del ajedrez clásico).
            </li>
            <li>
              <span className="text-white block mb-1">Complejidad Monumental:</span> Su espacio de estados legales se cifra en torno a 10^112, superando abrumadoramente al ajedrez (10^43) y aproximándose al Go.
            </li>
            <li>
              <span className="text-white block mb-1">Determinismo Absoluto:</span> Sin dados ni cartas, cada flecha altera de manera irreversible el tablero hasta la compartimentación final en territorios independientes.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">1. Invention et Origines</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Créateur :</span> Inventé en 1988 par l'ingénieur et problémiste d'échecs argentin <strong className="text-purple-300">Walter Zamkauskas</strong> à Buenos Aires.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Diffusion Internationale :</span> Présenté au public dans la revue argentine <em>El Acertijo</em> en 1992, le jeu conquit immédiatement les cercles mathématiques mondiaux.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">2. Révolution dans la Théorie des Jeux Combinatoires</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Le Jeu des Amazones est une référence incontournable en théorie des jeux combinatoires. Le grand mathématicien <strong className="text-purple-300">Elwyn Berlekamp</strong> en a modélisé les fins de partie à l'aide des nombres surréels.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Aux Olympiades Informatiques, les moteurs d'Amazones ont joué un rôle de pionnier dans l'évolution des algorithmes de recherche arborescente Monte-Carlo (MCTS).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">3. Vertiges Mathématiques et Faits Notables</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Arborescence Inouïe :</span> Déplacer une Amazone comme une Dame d'échecs puis tirer une flèche bloqueuse offre 2 176 coups légaux distincts dès l'ouverture ! (Contre seulement 20 aux échecs classiques).
            </li>
            <li>
              <span className="text-white block mb-1">Complexité d'État :</span> Évaluée à environ 10^112 configurations, elle surpasse largement celle des échecs (10^43).
            </li>
            <li>
              <span className="text-white block mb-1">Zéro Hasard :</span> Chaque flèche modifie irréversiblement la géométrie du plateau jusqu'à l'isolement complet des zones de jeu.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">1. Erfindung und Ursprünge</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Erfinder:</span> 1988 vom argentinischen Ingenieur und Schachkomponisten <strong className="text-purple-300">Walter Zamkauskas</strong> in Buenos Aires ersonnen.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Weltweite Verbreitung:</span> Nach der Erstveröffentlichung in der argentinischen Denkspiel-Zeitschrift <em>El Acertijo</em> 1992 fand das Spiel rasend schnell weltweite Beachtung in mathematischen Gesellschaften.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">2. Meilenstein der Kombinatorischen Spieltheorie</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Das Spiel der Amazonen gilt als Paradebeispiel kombinatorischer Spieltheorie. Der berühmte Mathematiker <strong className="text-purple-300">Elwyn Berlekamp</strong> analysierte die Endspiele meisterhaft mithilfe surrealer Zahlen.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Bei den internationalen Computer-Olympiaden trugen Amazonen-Programme maßgeblich zur Entwicklung moderner Monte-Carlo-Baumsuche-Algorithmen (MCTS) bei.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-purple-400 uppercase mb-2 tracking-wider">3. Unglaubliche Mathematische Dimensionen</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Gewaltiger Verzweigungsgrad:</span> Da jede Amazone wie eine Schachdame zieht und sofort einen Pfeil abschießt, hat der Startspieler sagenhafte 2.176 reguläre Eröffnungszüge zur Auswahl! (Beim Schach sind es gerade einmal 20).
            </li>
            <li>
              <span className="text-white block mb-1">Zustandsraum:</span> Auf rund 10^112 geschätzt, übertrifft es Schach (10^43) um Dimensionen.
            </li>
            <li>
              <span className="text-white block mb-1">Reine Taktik:</span> Frei von Würfeln oder Zufall, formt jeder Pfeil das Spielfeld dauerhaft um.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  corsa: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invenzione e Origini</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creatore:</span> Ideato dal designer di giochi italiano <strong className="text-orange-300">Mirko Marchesi</strong> e pubblicato dalla rinomata casa editrice francese <em>Gigamic</em> nel 1997.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Origini e Pinko Pallino:</span> Quoridor è l'evoluzione raffinata di un precedente gioco ideato dallo stesso Marchesi nel 1975, intitolato <em>Pinko Pallino</em> (pubblicato da E.P. Milano), giocato su una scacchiera con barriere mobili e pedine in legno.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Storia ed evoluzione nel mondo dell'AI</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Quoridor è diventato rapidamente un punto di riferimento per l'intelligenza artificiale e la teoria dei grafi. Nel 1997 ha vinto il prestigioso premio <strong className="text-orange-300">Mensa Select</strong> negli Stati Uniti.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Per i ricercatori universitari, Quoridor rappresenta un banco di prova ideale per gli algoritmi di ricerca del percorso minimo (<em>Shortest Path</em> come A* e Dijkstra), combinati con la teoria min-max: posizionare un muro allunga il cammino dell'avversario ma riduce la propria riserva di barriere per il finale.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Curiosità e regole matematiche interessanti</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La Regola Sacra del Cammino:</span> È severamente vietato chiudere completamente l'avversario tra i muri: deve sempre esistere almeno un percorso valido verso la meta, anche se tortuoso.
            </li>
            <li>
              <span className="text-white block mb-1">Il Salto della Pedina:</span> Quando due pedine si trovano faccia a faccia senza muri intermedi, è consentito saltare sopra l'avversario, guadagnando una casella di vantaggio cruciale nella corsa.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad:</span> Dal 2020 Quoridor fa parte delle discipline ufficiali della <em>Mind Sports Olympiad (MSO)</em>, con campioni internazionali che calcolano la parità delle barriere residue come negli scacchi.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invention and Origins</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creator:</span> Designed by Italian game inventor <strong className="text-orange-300">Mirko Marchesi</strong> and published by French publisher <em>Gigamic</em> in 1997.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Pinko Pallino Heritage:</span> Quoridor evolved from Marchesi's 1975 game <em>Pinko Pallino</em> (released by E.P. Milano), which pioneered moving pawn races navigated through modular wooden fence barriers.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. History &amp; AI Evolutionary Benchmark</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Awarded the prestigious <strong className="text-orange-300">Mensa Select</strong> honor in 1997, Quoridor quickly became a foundational benchmark in computer science and graph theory.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            For academic AI research, Quoridor provides an ideal testbed balancing dynamic shortest-path computation (A* and Dijkstra search) with game tree min-max evaluation: dropping a wall lengthens enemy distance while depleting scarce endgame resources.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Mathematical Rules &amp; Tournament Trivia</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">The Golden Rule of Passage:</span> It is illegal to completely wall off an opponent; at least one open topological path to the goal row must remain accessible at all times.
            </li>
            <li>
              <span className="text-white block mb-1">Pawn Leaping:</span> When two pawns meet face-to-face with no intervening wall, you may leap over your opponent, gaining a decisive one-square sprint tempo.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad:</span> Since 2020, Quoridor has featured as an official tournament event at the <em>Mind Sports Olympiad (MSO)</em>.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invención y Orígenes</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creador:</span> Diseñado por el prolífico inventor italiano <strong className="text-orange-300">Mirko Marchesi</strong> y publicado por la prestigiosa editorial francesa <em>Gigamic</em> en 1997.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">El Legado de Pinko Pallino:</span> Quoridor es la evolución directa y perfeccionada de <em>Pinko Pallino</em>, creado por el propio Marchesi en 1975 (publicado en Milán), donde ya se introducían los peones de madera sorteando muros móviles.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Historia y Revolución en la Inteligencia Artificial</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Galardonado con el ilustre premio <strong className="text-orange-300">Mensa Select</strong> en 1997 en Estados Unidos, Quoridor se convirtió de inmediato en un referente para la ciencia computacional y la teoría de grafos.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Para los investigadores de inteligencia artificial, Quoridor representa el equilibrio perfecto entre algoritmos de búsqueda del camino más corto (como A* y Dijkstra) y árboles de decisión: cada muro colocado alarga la trayectoria rival pero consume un recurso insustituible para el final de partida.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Reglas Matemáticas y Curiosidades</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La Regla de Oro del Camino Libre:</span> Está estrictamente prohibido encerrar por completo al oponente; siempre debe quedar expedito al menos un camino transitable hacia el lado opuesto.
            </li>
            <li>
              <span className="text-white block mb-1">El Salto del Peón:</span> Cuando dos peones quedan cara a cara sin obstáculos intermedios, está permitido saltar por encima del rival, ganando una casilla vital en la carrera hacia la victoria.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad:</span> Desde 2020 Quoridor forma parte del programa oficial de la <em>Mind Sports Olympiad (MSO)</em>, congregando a maestros internacionales de la estrategia.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Invention et Origines</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Créateur :</span> Conçu par l'auteur italien <strong className="text-orange-300">Mirko Marchesi</strong> et édité par la célèbre maison française <em>Gigamic</em> en 1997.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">L'Héritage de Pinko Pallino :</span> Quoridor découle de <em>Pinko Pallino</em>, créé par Marchesi en 1975 à Milan, premier jeu à marier course de pions et pose de barrières en bois amovibles.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Révolution dans l'Intelligence Artificielle</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Lauréat du prestigieux prix <strong className="text-orange-300">Mensa Select</strong> en 1997 aux États-Unis, Quoridor est rapidement devenu un cas d'étude universitaire incontournable en théorie des graphes.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Pour les chercheurs en IA, Quoridor est un terrain d'essai idéal combinant la recherche du plus court chemin (algorithmes A* et Dijkstra) et l'évaluation combinatoire min-max : chaque barrière posée allonge le chemin adverse tout en amputant sa propre réserve.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Règles Clés et Faits Notables</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La Règle d'Or de l'Issue :</span> Il est rigoureusement interdit de bloquer totalement l'adversaire ; au moins un chemin vers la ligne d'arrivée doit impérativement rester ouvert.
            </li>
            <li>
              <span className="text-white block mb-1">Le Saut de Pion :</span> Lorsque deux pions se font face sans mur intermédiaire, il est autorisé de sauter par-dessus le pion adverse pour gagner un temps précieux.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad :</span> Depuis 2020, Quoridor est une discipline officielle disputée aux <em>Mind Sports Olympiad (MSO)</em>.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">1. Erfindung und Ursprünge</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Erfinder:</span> Entwickelt vom italienischen Spieleautor <strong className="text-orange-300">Mirko Marchesi</strong> und 1997 vom französischen Verlag <em>Gigamic</em> veröffentlicht.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Pinko Pallino Wurzeln:</span> Quoridor ist die vollendete Weiterentwicklung von Marchesis Spiel <em>Pinko Pallino</em> aus dem Jahr 1975 (erschienen in Mailand), das erstmals Holzpöppel und mobile Barrieren vereinte.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">2. Meilenstein der KI-Forschung</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Ausgezeichnet mit dem begehrten <strong className="text-orange-300">Mensa Select</strong> Award 1997, wurde Quoridor schnell zum Paradebeispiel in Informatik und Graphentheorie.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Für KI-Entwickler verbindet Quoridor optimale Pfadsuche (A*- und Dijkstra-Algorithmen) mit Min-Max-Entscheidungen: Jede platzierte Wand verlängert den gegnerischen Weg, verringert aber das eigene Barrieren-Kontingent.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">3. Mathematische Gesetze und Turniersport</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Die goldene Weg-Regel:</span> Es ist streng verboten, den Gegner komplett einzumauern; stets muss mindestens ein gangbarer Pfad zur Ziellinie frei bleiben.
            </li>
            <li>
              <span className="text-white block mb-1">Der Pöppel-Sprung:</span> Stehen sich zwei Spielfiguren ohne Trennwand gegenüber, darf man direkt über die gegnerische Figur springen.
            </li>
            <li>
              <span className="text-white block mb-1">Mind Sports Olympiad:</span> Seit 2020 wird Quoridor offiziell bei den <em>Mind Sports Olympiad (MSO)</em> auf Weltmeisterschaftsniveau gespielt.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  domineering: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">1. Invenzione e Origini</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creatore:</span> Fu inventato intorno al 1974 dal matematico svedese <strong className="text-rose-300">Göran Andersson</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Altri Nomi:</span> Inizialmente noto come "Dominoes" e talvolta chiamato "Stop-Gate" o "Crosscram". Fu poi definitivamente ribattezzato "Domineering" all'inizio degli anni '80.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">2. Storia Matematica</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Domineering deve la sua immensa popolarità all'essere stato utilizzato come "cavallo di battaglia" dal leggendario matematico <strong className="text-rose-300">John Horton Conway</strong>. Fu uno dei giochi chiave per spiegare e sviluppare la Teoria dei Giochi Combinatori (Combinatorial Game Theory) - in particolare la teoria dei numeri surreali - presentata nel celebre libro <em>"Winning Ways for your Mathematical Plays"</em> (1982).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">3. Curiosità e Teoria dei Giochi</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Partizan Game:</span> In Domineering, il giocatore Verticale e il giocatore Orizzontale hanno mosse diverse a disposizione. Questo lo rende un "gioco partigiano", in cui i valori delle mosse possono essere rappresentati matematicamente come numeri interi, frazioni o persino infinitesimali!
            </li>
            <li>
              <span className="text-white block mb-1">Risolto dai computer:</span> Nel 2000, il ricercatore Jos Uiterwijk è riuscito a determinare tramite computer che, su una scacchiera 8x8 standard, chi muove per primo in verticale ha l'assoluta e garantita vittoria con gioco perfetto.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">1. Invention and Origins</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creator:</span> Invented around 1974 by Swedish mathematician <strong className="text-rose-300">Göran Andersson</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Alternate Titles:</span> Originally introduced as "Dominoes" and periodically known as "Stop-Gate" or "Crosscram", it was formally coined "Domineering" in the early 1980s.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">2. History and Mathematics</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Domineering gained worldwide mathematical renown when adopted as the flagship showcase by legendary mathematician <strong className="text-rose-300">John Horton Conway</strong>. It served as a quintessential touchstone for establishing Combinatorial Game Theory and Conway's surreal numbers in the monumental treatise <em>"Winning Ways for your Mathematical Plays"</em> (1982).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">3. Game Theory &amp; Computer Solution</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">A Pure Partisan Game:</span> Vertical and Horizontal players command asymmetric move sets, allowing sub-board positions to be evaluated as integers, fractions, or infinitesimals.
            </li>
            <li>
              <span className="text-white block mb-1">Solved by Supercomputers:</span> In 2000, AI researcher Jos Uiterwijk computationally solved standard 8x8 Domineering, proving that the first (Vertical) player possesses an unstoppable forced win under optimal play.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">1. Invención y Orígenes</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creador:</span> Inventado en torno a 1974 por el matemático sueco <strong className="text-rose-300">Göran Andersson</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Otros Nombres:</span> Conocido inicialmente como "Dominoes" y denominado en ocasiones "Stop-Gate" o "Crosscram", adoptó definitivamente el nombre "Domineering" a comienzos de los años 80.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">2. Historia y Teoría Matemática</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Domineering alcanzó fama mundial al convertirse en el juego fetiche del ilustre matemático <strong className="text-rose-300">John Horton Conway</strong>. Fue uno de los pilares para formular la Teoría de Juegos Combinatorios y la fascinante teoría de los números surreales en el célebre libro <em>"Winning Ways for your Mathematical Plays"</em> (1982).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">3. Teoría de Juegos y Resolución por Ordenador</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Juego Partisano Puro:</span> Los jugadores Vertical y Horizontal disponen de conjuntos de movimientos asimétricos, permitiendo que cada región del tablero se compute matemáticamente como números enteros, fracciones o infinitesimales.
            </li>
            <li>
              <span className="text-white block mb-1">Resuelto por Computación:</span> En el año 2000, el investigador Jos Uiterwijk resolvió computacionalmente el tablero estándar de 8x8, demostrando que el primer jugador (Vertical) tiene victoria matemática forzada e infalible con juego perfecto.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">1. Invention et Origines</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Créateur :</span> Conçu vers 1974 par le mathématicien suédois <strong className="text-rose-300">Göran Andersson</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Appellations Diverses :</span> D'abord appelé "Dominoes", puis "Stop-Gate" ou "Crosscram", il fut baptisé définitivement "Domineering" dans les années 1980.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">2. Révolution Mathématique et Nombres Surréels</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Domineering est devenu célèbre sous l'impulsion du légendaire mathématicien <strong className="text-rose-300">John Horton Conway</strong>. Il servit d'exemple fondateur pour théoriser les nombres surréels et la théorie des jeux combinatoires dans l'ouvrage de référence <em>"Winning Ways for your Mathematical Plays"</em> (1982).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">3. Jeu Partisan et Résolution Informatique</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Jeu Partisan Épuré :</span> Le joueur Vertical et le joueur Horizontal ayant des coups différents, la valeur des positions se décompose en entiers, fractions et infinitésimaux.
            </li>
            <li>
              <span className="text-white block mb-1">Résolu par la Machine :</span> En 2000, le chercheur Jos Uiterwijk a prouvé par ordinateur que sur une grille standard 8x8, le premier joueur (Vertical) possède une victoire forcée imparable.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">1. Erfindung und Ursprünge</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Erfinder:</span> Um 1974 vom schwedischen Mathematiker <strong className="text-rose-300">Göran Andersson</strong> entwickelt.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Frühe Titel:</span> Ursprünglich als "Dominoes" und zeitweise als "Stop-Gate" oder "Crosscram" bekannt, setzte sich Anfang der 1980er der Name "Domineering" durch.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">2. Meilenstein der Mathematik</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Domineering verdankt seinen Ruhm dem Ausnahme-Mathematiker <strong className="text-rose-300">John Horton Conway</strong>. Er nutzte es als Paradebeispiel für die Kombinatorische Spieltheorie und seine Theorie der surrealen Zahlen im Klassiker <em>"Winning Ways for your Mathematical Plays"</em> (1982).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-rose-400 uppercase mb-2 tracking-wider">3. Spieltheorie und Rechner-Lösung</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Partisanenspiel:</span> Die asymmetrischen Zugmöglichkeiten von Vertikal- und Horizontalspieler lassen sich exakt als Zahlenwerte und Infinitesimale berechnen.
            </li>
            <li>
              <span className="text-white block mb-1">Vollständig gelöst:</span> Im Jahr 2000 bewies der Informatiker Jos Uiterwijk per Computerberechnung, dass auf dem 8x8-Standardbrett der anziehende Vertikalspieler bei fehlerfreiem Spiel immer zwingend gewinnt.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  chain_triangle: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">1. Origini e "Dots and Boxes"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Creatore:</span> Questa variante prende origine dal più famoso "Dots and Boxes", inventato nel 1889 dal matematico francese Édouard Lucas (colui che ideò anche la Torre di Hanoi).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Il cambiamento:</span> Passando da una griglia di quadrati a una rete di triangoli equilateri, le dinamiche di gioco cambiano radicalmente. Ogni punto ora può collegarsi fino a 6 vicini invece di 4.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">2. Da dove arriva davvero?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Non esiste un inventore famoso o una "versione originale ufficiale" universalmente riconosciuta. Il gioco moderno deriva da:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2 mb-4">
            <li>giochi matematici di carta e matita sui triangoli;</li>
            <li>varianti di "Dots and Boxes";</li>
            <li>giochi astratti con elastici e pioli;</li>
            <li>puzzle geometrici educativi usati nelle scuole.</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Una parentela molto evidente è con il classico gioco matematico <span className="text-white">"Sim"</span>, inventato nel 1967 dal matematico Gustavus Simmons, dove si collegano punti per formare triangoli.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Le versioni moderne fisiche (spesso chiamate "Triggle") sono diventate un successo travolgente sui marketplace online e nei giochi di società contemporanei.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">3. Perché è diventato popolare</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4 mb-4">
            <li>
              <span className="text-white block mb-1">Effetto Social &amp; Video Virali:</span> Il gioco è estremamente "visivo": elastici colorati, triangoli che si moltiplicano, partite rapide e reazioni a catena spettacolari.
            </li>
            <li>
              <span className="text-white block mb-1">Facilissimo da capire:</span> Le regole si imparano in meno di un minuto, ma controllare il centro, bloccare triangoli multipli e creare "combo" richiede una notevole strategia e profondità.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">4. Il Fascino Matematico</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In Teoria dei Grafi e Topologia, il posizionamento degli elastici su una tassellatura triangolare è legato al calcolo della parità dei cicli minimi e all'evitamento di catene forzate. Chi cede il primo triangolo spesso innesca una cascata che decide la partita!
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">1. Origins and "Dots and Boxes"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Heritage:</span> Chain Triangle directly stems from the classic "Dots and Boxes", invented in 1889 by French mathematician Édouard Lucas (who also conceived the Tower of Hanoi).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Triangular Leap:</span> Transitioning from a square Cartesian grid to an equilateral triangular mesh fundamentally changes strategy. Each peg connects to up to 6 neighbors instead of 4.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">2. Where Does It Truly Originate?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            There is no single corporate inventor; rather, it coalesced from:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2 mb-4">
            <li>Recreational pencil-and-paper math puzzles on triangular grids;</li>
            <li>Rubber band geoboard puzzles utilized in STEM classrooms;</li>
            <li>Gustavus Simmons' famous 1967 mathematical game <em>"Sim"</em>.</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Modern tabletop physical editions (often branded as "Triggle") have surged in popularity globally as a kinetic family favorite.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">3. Viral Appeal &amp; Visual Tactility</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4 mb-4">
            <li>
              <span className="text-white block mb-1">Visual ASMR Magnet:</span> Stretching tactile bands across peg fields to snap instant triangles creates explosive kinetic chain reactions.
            </li>
            <li>
              <span className="text-white block mb-1">Instant Grasp, Fierce Mastery:</span> Taught in under sixty seconds, yet mastering board parity and setting inescapable multi-triangle traps demands keen topological awareness.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">4. Mathematical Elegance</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In graph theory, triangular tessellation creates non-trivial parity cycles. Forcing your adversary to lay the penultimate edge of a triangle frequently triggers a cascading domino effect that sweeps the entire board.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">1. Orígenes y "Dots and Boxes"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Raíces:</span> Chain Triangle evoluciona a partir del célebre "Timbiriche" o "Dots and Boxes", creado en 1889 por el matemático francés Édouard Lucas (autor también de las Torres de Hanói).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">La Transformación Triangular:</span> Al sustituir la cuadrícula clásica por una malla de triángulos equiláteros, la dinámica cambia por completo: cada pivote se conecta con hasta 6 vecinos en lugar de 4.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">2. ¿De dónde procede realmente?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            No cuenta con un inventor único registrado, sino que es el resultado de la confluencia de:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2 mb-4">
            <li>Juegos matemáticos de papel y lápiz sobre tramas triangulares;</li>
            <li>Geoplanos con elásticos utilizados en educación matemática STEM;</li>
            <li>El clásico juego combinatorio <em>"Sim"</em>, inventado en 1967 por Gustavus Simmons.</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Las versiones comerciales físicas contemporáneas (conocidas comercialmente como "Triggle") se han convertido en un fenómeno viral de entretenimiento familiar.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">3. Fenómeno Viral y Dinamismo Visual</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4 mb-4">
            <li>
              <span className="text-white block mb-1">Impacto Visual y Redes:</span> El uso de bandas elásticas tensadas que multiplican triángulos genera una experiencia táctil y reacciones en cadena espectaculares.
            </li>
            <li>
              <span className="text-white block mb-1">Reglas Inmediatas:</span> Se asimila en medio minuto, pero controlar los nudos centrales y forzar encadenamientos múltiples exige cálculo y precisión.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">4. Atractivo Topológico</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            En teoría de grafos, las mallas triangulares presentan ciclos de paridad estrictos. El jugador que se ve obligado a colocar el segundo lado de un triángulo cede una avalancha de puntos en cascada que suele decidir el desenlace.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">1. Origines et "La Pipopipette"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Racines :</span> Chain Triangle s'inspire directement du jeu « La Pipopipette » (Dots and Boxes), inventé en 1889 par le mathématicien français Édouard Lucas (également créateur des Tours de Hanoï).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">La Révolution Triangulaire :</span> Le passage d'une grille carrée à un maillage de triangles équilatéraux métamorphose la partie : chaque sommet se lie à 6 voisins au lieu de 4.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">2. D'où vient-il vraiment ?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Sans auteur unique revendiqué, le jeu moderne résulte du croisement entre :
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2 mb-4">
            <li>Les jeux papier-crayon de géométrie récréative ;</li>
            <li>Les géoplans à élastiques des ateliers scientifiques ;</li>
            <li>Le célèbre jeu mathématique <em>« Sim »</em> formulé en 1967 par Gustavus Simmons.</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Les éditions de table physiques (souvent commercialisées sous le nom « Triggle ») rencontrent aujourd'hui un immense engouement mondial.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">3. Succès Viral et Plaisir Tactile</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4 mb-4">
            <li>
              <span className="text-white block mb-1">Attrait Visuel Immédiat :</span> Tendre des élastiques colorés qui font jaillir des grappes de triangles offre une expérience cinétique ultra-satisfaisante.
            </li>
            <li>
              <span className="text-white block mb-1">Prise en Main Éclair :</span> Compris en quelques secondes, il requiert néanmoins une fine maîtrise de la parité pour piéger son rival.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">4. Élégance Mathématique</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            En théorie des graphes, le pavage triangulaire obéit à des cycles stricts : céder le deuxième côté d'un triangle déclenche souvent une réaction en cascade qui scelle le sort du match.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">1. Ursprünge und "Kästchenziehen"</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Herkunft:</span> Chain Triangle entspringt dem klassischen „Kästchenziehen“ (Dots and Boxes), das 1889 vom französischen Mathematiker Édouard Lucas (Erfinder der Türme von Hanoi) ersonnen wurde.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Das Dreiecksgitter:</span> Der Wechsel vom Rechteckgitter zum gleichseitigen Dreiecksnetz verändert die Taktik grundlegend: Jeder Punkt vernetzt sich mit bis zu 6 Nachbarn.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">2. Woher kommt das Spiel wirklich?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Es gibt keinen einzelnen Konzern-Erfinder, sondern eine organische Entstehung aus:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2 mb-4">
            <li>Mathematischen Papier-und-Bleistift-Spielen;</li>
            <li>Geobrettern mit Gummibändern im Geometrie-Unterricht;</li>
            <li>Gustavus Simmons' bekanntem Graphenspiel <em>„Sim“</em> (1967).</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Moderne Brettspielausgaben (oft als „Triggle“ vermarktet) sind heute weltweite Bestseller im Bereich taktischer Familienspiele.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">3. Viraler Reiz und Haptik</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4 mb-4">
            <li>
              <span className="text-white block mb-1">Optisches Highlight:</span> Gummibänder, die sich spannen und Dreiecke formen, sorgen für visuell mitreißende Kettenreaktionen.
            </li>
            <li>
              <span className="text-white block mb-1">Blitzschnell verstanden:</span> Regeln in 30 Sekunden verinnerlicht, verlangt das Vermeiden von Vorlagen tiefes topologisches Gespür.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-yellow-400 uppercase mb-2 tracking-wider">4. Topologische Faszination</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In der Graphentheorie erzeugen Dreiecksmuster strenge Paritätsketten: Wer gezwungen ist, die vorletzte Kante zu setzen, löst oft eine unaufhaltsame Punktelawine aus.
          </p>
        </div>
      </div>
    )
  },
  hex: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">1. La doppia invenzione</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Hex è uno dei rari giochi ad essere stato inventato due volte in modo completamente indipendente da due menti brillanti del Novecento.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Piet Hein (1942):</span> Il matematico, poeta e designer danese lo ideò mentre rifletteva sul celebre "Teorema dei Quattro Colori". Lo chiamò inizialmente <em>Polygon</em> e ne pubblicò le regole sul quotidiano danese <em>Politiken</em>.
            </li>
            <li>
              <span className="text-white block mb-1">John Nash (1948):</span> Anni dopo, il leggendario matematico premio Nobel John Nash (la cui vita è narrata nel film <em>A Beautiful Mind</em>) reinventò il gioco mentre era studente a Princeton. I colleghi lo ribattezzarono familiarmente "Nash" o "John", anche perché veniva giocato sulle piastrelle esagonali dei bagni del campus universitario!
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">2. Perché non esiste il pareggio</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Una delle proprietà matematiche più straordinarie di Hex è che <strong className="text-white">il pareggio è impossibile</strong>. Il matematico David Gale dimostrò che, a tabellone pieno, deve necessariamente esistere un cammino continuo che collega un lato al suo opposto. Questa equivalenza è formalmente collegata al <em>Teorema del Punto Fisso di Brouwer</em> in topologia: se impedisci all'avversario di connettere i suoi due lati, stai contemporaneamente costruendo il tuo cammino vincente!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">3. Il vantaggio di chi inizia</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            John Nash dimostrò tramite il celebre <strong className="text-white">"Strategy-Stealing Argument"</strong> che il primo giocatore possiede sempre una strategia teorica vincente. Se esistesse una strategia per il secondo giocatore, il primo potrebbe fare una mossa qualsiasi e poi "rubarla", trattando la pedina iniziale come un vantaggio gratuito. Tuttavia, calcolare esplicitamente questa sequenza è un problema <em>PSPACE-completo</em>, rendendo il gioco fresco e insolubile per gli umani.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">4. La "Regola della Torta" (Pie Rule)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Per bilanciare il vantaggio del primo giocatore nei tornei ufficiali, viene impiegata la cosiddetta "Regola della Torta" (uno taglia, l'altro sceglie): dopo che il primo giocatore ha piazzato la prima pietra, il secondo ha la facoltà di scambiarsi di ruolo e fare sua quella mossa, costringendo il primo a non giocare aperture troppo forti nel centro del rombo.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">5. Curiosità Pop</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Nel 1952 la Parker Brothers commercializzò ufficialmente il gioco battezzandolo <em>HEX</em>. Il celebre divulgatore Martin Gardner gli dedicò ampio spazio nella sua celebre rubrica su <em>Scientific American</em>, consacrandolo tra i giochi matematici più eleganti e venerati della storia.
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">1. The Double Invention</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Hex is one of the exceptionally rare board games independently invented twice by two brilliant mathematical minds of the 20th century.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Piet Hein (1942):</span> The Danish mathematician, poet, and designer devised it while meditating on the Four Color Theorem, naming it <em>Polygon</em> and publishing it in the Danish newspaper <em>Politiken</em>.
            </li>
            <li>
              <span className="text-white block mb-1">John Nash (1948):</span> Years later, Nobel Laureate John Nash (depicted in <em>A Beautiful Mind</em>) independently formulated it as a graduate student at Princeton. Fellow students dubbed it "Nash" or "John", frequently playing it on the hexagonal floor tiles of Princeton's Fine Hall bathrooms!
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">2. Why Draws Are Mathematically Impossible</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            One of Hex's most astounding mathematical properties is that <strong className="text-white">a draw is topologically impossible</strong>. David Gale proved that any fully occupied board must contain a continuous connecting path for one of the two players. This proof is formally equivalent to <em>Brouwer's Fixed Point Theorem</em>: blocking your opponent's path invariably creates your own!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">3. First-Player Advantage &amp; Strategy Stealing</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            John Nash formulated the celebrated <strong className="text-white">Strategy-Stealing Argument</strong>, proving that player 1 must possess a winning strategy. If player 2 had a theoretical win, player 1 could make an arbitrary opening move and adopt player 2's strategy, treating their extra stone as an asset. Because computing the exact winning line is <em>PSPACE-complete</em>, practical games remain fiercely competitive.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">4. The "Pie Rule" (Swap Option)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            To nullify first-turn bias in championship play, Hex adopts the classic "Pie Rule" (one cuts, the other chooses): after Player 1 places the inaugural stone, Player 2 may either play normally or elect to swap sides and adopt that opening stone, compelling Player 1 to play fair, balanced openers.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">5. Popular Culture &amp; Martin Gardner</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In 1952, Parker Brothers commercially released the game under the name <em>HEX</em>. Later, Martin Gardner's landmark column in <em>Scientific American</em> catapulted Hex to international renown, cementing it as a timeless pinnacle of mathematical beauty.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">1. La Doble Invención</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Hex es uno de los fascinantes y raros juegos inventados dos veces de manera totalmente independiente por dos genios matemáticos del siglo XX.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Piet Hein (1942):</span> El prolífico matemático, poeta y diseñador danés lo concibió meditando sobre el Teorema de los Cuatro Colores, bautizándolo como <em>Polygon</em> y dándolo a conocer en el diario <em>Politiken</em>.
            </li>
            <li>
              <span className="text-white block mb-1">John Nash (1948):</span> Años más tarde, el célebre premio Nobel John Nash (cuya vida inspiró la película <em>Una mente maravillosa</em>) lo reinventó como estudiante en Princeton. Sus compañeros lo llamaban cariñosamente "Nash" o "John", jugándolo a menudo sobre las baldosas hexagonales de los baños de la universidad.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">2. Por qué el empate es matemáticamente imposible</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Una de las propiedades más hermosas de Hex es que <strong className="text-white">las tablas o empates no existen</strong>. El matemático David Gale demostró que en cualquier tablero completo siempre existe un camino ininterrumpido que conecta dos lados opuestos. Este hecho equivale formalmente al célebre <em>Teorema del Punto Fijo de Brouwer</em> en topología: bloquear al rival implica forzosamente construir tu propia senda de victoria.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">3. Ventaja del primer jugador y robo de estrategia</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            John Nash demostró mediante el célebre <strong className="text-white">"Argumento del Robo de Estrategia"</strong> que el primer jugador siempre dispone de una victoria teórica asegurada. Si el segundo jugador tuviera una estrategia ganadora, el primero podría colocar una piedra aleatoria y usurparla. No obstante, hallar la secuencia óptima es computacionalmente <em>PSPACE-completo</em>, manteniendo las partidas abiertas y vibrantes.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">4. La "Regla del Pastel" (Pie Rule o Intercambio)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Para neutralizar la ventaja del jugador que abre en competiciones oficiales, se aplica la conocida regla "uno corta, el otro elige": tras la primera jugada, el segundo jugador tiene derecho a intercambiar bandos y apoderarse de esa primera piedra, obligando a jugar aperturas mesuradas.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">5. Cultura Popular y Martin Gardner</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            En 1952, la juguetera Parker Brothers lanzó el juego comercial bajo el nombre <em>HEX</em>. Poco después, el legendario divulgador Martin Gardner en su columna de <em>Scientific American</em> catapultó Hex a la inmortalidad como una cumbre del pensamiento lógico.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">1. La Double Invention</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Hex est l'un des rares chefs-d'œuvre à avoir été inventé deux fois indépendamment par deux esprits scientifiques majeurs du XXe siècle.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Piet Hein (1942) :</span> Le mathématicien et poète danois le conçut en réfléchissant au problème des quatre couleurs, sous le nom <em>Polygon</em>, et publia ses règles dans le quotidien danois <em>Politiken</em>.
            </li>
            <li>
              <span className="text-white block mb-1">John Nash (1948) :</span> Quelques années plus tard, le prix Nobel John Nash (héros du film <em>Un homme d'exception</em>) le réinventa à Princeton. Ses condisciples l'appelèrent "Nash", y jouant souvent sur le carrelage hexagonal des salles de bains du campus !
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">2. L'Impossibilité Mathématique du Match Nul</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Hex possède la propriété topologique stupéfiante de <strong className="text-white">ne jamais pouvoir se solder par un nul</strong>. David Gale a prouvé que tout plateau complet relie obligatoirement deux bords opposés, un résultat mathématiquement équivalent au <em>Théorème du point fixe de Brouwer</em>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">3. Avantage au Premier Joueur et Vol de Stratégie</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            John Nash prouva par l'élégant <strong className="text-white">« Vol de Stratégie »</strong> que le premier joueur possède toujours une stratégie théorique gagnante. Mais déterminer concrètement les coups gagnants est un problème <em>PSPACE-complet</em>, garantissant des duels passionnants pour les joueurs humains.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">4. La Règle du Gâteau (Pie Rule)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Pour neutraliser l'avantage du trait en tournoi, les joueurs appliquent la règle du gâteau (l'un coupe, l'autre choisit) : après la pose de la première pierre, le second joueur peut décider d'intervertir les couleurs et de récupérer ce coup initial.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">5. Rayonnement et Martin Gardner</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Commercialisé par Parker Brothers en 1952 sous le nom <em>HEX</em>, le jeu devint une légende après les chroniques de Martin Gardner dans <em>Scientific American</em>, l'érigeant au panthéon des jeux de pure logique.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">1. Die Doppelte Erfindung</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Hex ist eines der seltenen Spiele, die von zwei mathematischen Genies des 20. Jahrhunderts völlig unabhängig voneinander erfunden wurden.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Piet Hein (1942):</span> Der dänische Mathematiker und Dichter entwickelte es inspiriert vom Vier-Farben-Satz unter dem Namen <em>Polygon</em> und stellte es in der Zeitung <em>Politiken</em> vor.
            </li>
            <li>
              <span className="text-white block mb-1">John Nash (1948):</span> Jahre später erfand Nobelpreisträger John Nash (bekannt aus <em>A Beautiful Mind</em>) das Spiel als Doktorand in Princeton neu. Seine Kollegen nannten es „Nash“, da sie es oft auf den sechseckigen Bodenfliesen der Universität spielten!
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">2. Warum ein Unentschieden unmöglich ist</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Zu den faszinierendsten mathematischen Gesetzen von Hex gehört, dass <strong className="text-white">ein Remis topologisch unmöglich ist</strong>. David Gale bewies, dass jedes voll besetzte Brett eine ununterbrochene Siegeskette enthält. Dieser Beweis ist äquivalent zu <em>Brouwers Fixpunktsatz</em>: Wer den Gegner blockiert, baut zeitgleich den eigenen Pfad.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">3. Anzugsvorteil und Strategie-Diebstahl</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            John Nash bewies mit dem berühmten <strong className="text-white">„Strategy-Stealing-Argument“</strong>, dass der Startspieler stets eine mathematische Gewinnstrategie besitzt. Da das Berechnen dieser Züge jedoch <em>PSPACE-vollständig</em> ist, bleiben Partien für Menschen hochgradig komplex und spannend.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">4. Die Kuchenregel (Pie Rule)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Um den Anzugsvorteil bei Turnieren auszugleichen, gilt die Kuchenregel („Einer teilt, der andere wählt“): Nach dem ersten Zug darf der zweite Spieler wählen, ob er die Seiten tauschen und diesen ersten Stein übernehmen möchte.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-fuchsia-400 uppercase mb-2 tracking-wider">5. Popkultur und Martin Gardner</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            1952 brachte Parker Brothers das Spiel als <em>HEX</em> heraus. Durch Martin Gardners legendäre Kolumne im <em>Scientific American</em> wurde Hex weltberühmt und gilt als Juwel moderner Mathematik.
          </p>
        </div>
      </div>
    )
  },
  orbito: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">1. L'Autore e l'Editore</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Orbito è stato ideato da <strong className="text-white">Daniel Quodbach</strong> ed è pubblicato da <strong className="text-white">FlexiQ Games</strong>, una casa editrice belga specializzata in giochi che stimolano l'adattabilità e la flessibilità cognitiva.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Il gioco si inserisce nella categoria degli astratti moderni "veloci" (la partita dura in media meno di 10 minuti), ma richiede una costante rielaborazione spaziale.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">2. Le Notizie più Curiose</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Il Tabellone Dinamico:</span> La caratteristica unica di Orbito è il suo tabellone "shifting" (scorrevole). Tutte le posizioni delle biglie sono collegate a due orbite concentriche (quella esterna e quella interna) che ruotano in senso antiorario.
            </li>
            <li>
              <span className="text-white block mb-1">Vincere "dopo" il pulsante:</span> Una delle regole più particolari è che non vinci quando appoggi la biglia, ma solo dopo aver premuto il pulsante centrale. Se piazzando la tua biglia crei una fila di 4, ma il movimento indotto dal pulsante rompe quella fila, non hai vinto. Al contrario, puoi vincere se il movimento del tabellone allinea le tue biglie per te!
            </li>
            <li>
              <span className="text-white block mb-1">Il fattore "Sabotaggio":</span> All'inizio del tuo turno, hai il diritto di spostare una biglia dell'avversario in una posizione adiacente libera. Questa mossa è fondamentale per spezzare i piani nemici prima ancora di piazzare la propria sfera.
            </li>
            <li>
              <span className="text-white block mb-1">Adattabilità estrema:</span> A differenza di giochi come Forza 4, dove la situazione è statica, in Orbito la configurazione cambia a ogni singolo turno, costringendo a visualizzare il tabellone con una mossa di anticipo.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">3. Come si gioca in pillole</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Obiettivo:</span> Allineare 4 biglie del proprio colore in linea retta (orizzontale, verticale o diagonale).
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2">
            <li>(Opzionale) Sposta una biglia avversaria in uno spazio vuoto adiacente.</li>
            <li>Piazza una tua biglia in uno spazio vuoto.</li>
            <li>Premi il pulsante centrale Orbito: tutte le biglie scivolano di una posizione lungo la loro orbita!</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">4. Riconoscimenti Internazionali</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Grazie alla sua semplicità unita a una notevole profondità tattica, Orbito è stato premiato come <strong className="text-white">Mensa Select</strong> negli Stati Uniti e acclamato a livello internazionale per la sua capacità di generare duelli rapidi e avvincenti.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            È considerato un gioco ideale per stimolare la rotazione mentale spaziale, rendendolo perfetto per appassionati di logica e programmazione.
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">1. Creator and Publisher</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Orbito was created by <strong className="text-white">Daniel Quodbach</strong> and published by <strong className="text-white">FlexiQ Games</strong>, a Belgian board game studio renowned for titles that cultivate cognitive adaptability.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            It belongs to the fast-paced modern abstract genre (matches average under 10 minutes), delivering tremendous tactical richness and spatial calculation.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">2. Kinetic Mechanics &amp; Trivia</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Shifting Concentric Tracks:</span> Orbito's signature feature is its mechanical board. All marble indentations belong to two counter-clockwise concentric orbits (inner and outer).
            </li>
            <li>
              <span className="text-white block mb-1">Victory "After" the Button:</span> You do not win upon setting your marble, but strictly after pressing the center Orbito button. If your placement forms 4-in-a-row but the rotation disrupts it, you have not won. Conversely, you can win if the board rotation aligns your marbles for you!
            </li>
            <li>
              <span className="text-white block mb-1">The Sabotage Phase:</span> At the start of your turn, you may slide an opponent's marble into an adjacent empty cavity, disrupting their line before placing your own marble.
            </li>
            <li>
              <span className="text-white block mb-1">Extreme Adaptability:</span> Unlike static games like Connect Four, the board shifts on every turn, challenging players to mentally forecast positions one full rotation ahead.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">3. How to Play in a Nutshell</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Objective:</span> Align 4 marbles of your color in a straight line (horizontally, vertically, or diagonally).
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2">
            <li>(Optional) Shift one adjacent opponent marble into a neighboring empty space.</li>
            <li>Place your marble into any open hole.</li>
            <li>Press the center Orbito button: all marbles slide one step along their orbit!</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">4. Awards &amp; Mental Rotation</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Celebrated for combining rules simplicity with dynamic depth, Orbito won the prestigious <strong className="text-white">Mensa Select</strong> award and gained worldwide acclaim among abstract gaming communities.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            It is an extraordinary training ground for spatial mental rotation, beloved by coders, puzzle solvers, and competitive minds alike.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">1. Autor y Editorial</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Orbito fue diseñado por <strong className="text-white">Daniel Quodbach</strong> y editado por <strong className="text-white">FlexiQ Games</strong>, una editorial belga especializada en juegos que potencian la flexibilidad cognitiva y la agilidad mental.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Se encuadra dentro de los juegos abstractos rápidos contemporáneos (las partidas suelen resolverse en menos de 10 minutos), exigiendo una constante reevaluación visual del espacio.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">2. Curiosidades y Mecánicas Cinéticas</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Tablero Mecánico Deslizante:</span> La seña de identidad de Orbito es su tablero en movimiento continuo. Todas las canicas se encuentran en dos órbitas concéntricas (interior y exterior) que giran en sentido antihorario.
            </li>
            <li>
              <span className="text-white block mb-1">Victoria "Tras" el Pulsador:</span> No se gana al colocar la canica, sino únicamente tras accionar el pulsador central. Si al colocar tu canica formas 4 en raya pero el giro rompe la alineación, no has ganado. ¡Por el contrario, puedes ganar si el movimiento del tablero alinea tus piezas automáticamente!
            </li>
            <li>
              <span className="text-white block mb-1">Fase de Sabotaje:</span> Al comenzar tu turno, puedes desplazar una canica rival a un hueco adyacente libre, desbaratando la estrategia enemiga antes de colocar tu propia pieza.
            </li>
            <li>
              <span className="text-white block mb-1">Adaptabilidad Total:</span> A diferencia de juegos estáticos como Conecta 4, la disposición varía en cada turno, obligando a visualizar el tablero con un paso de rotación por delante.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">3. Cómo se juega en síntesis</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Objetivo:</span> Alinear 4 canicas de tu color en línea recta (horizontal, vertical o diagonal).
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2">
            <li>(Opcional) Desplaza una canica rival a un espacio contiguo vacío.</li>
            <li>Coloca una canica de tu color en cualquier casilla vacía.</li>
            <li>Presiona el botón central de Orbito: ¡todas las canicas avanzan una posición en su órbita!</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">4. Reconocimientos y Premio Mensa Select</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Galardonado con el ilustre premio <strong className="text-white">Mensa Select</strong> en Estados Unidos, Orbito ha conquistado a jugadores de todo el mundo por combinar reglas intuitivas con una vibrante agudeza táctica.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Es un ejercicio magistral para ejercitar la rotación mental espacial, ideal para entusiastas de la lógica, el ajedrez y la programación.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">1. Créateur et Éditeur</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Orbito a été conçu par <strong className="text-white">Daniel Quodbach</strong> et publié par <strong className="text-white">FlexiQ Games</strong>, un éditeur belge réputé pour ses jeux stimulant l'adaptabilité cognitive et la vivacité cérébrale.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Il s'illustre dans la catégorie des jeux abstraits modernes vifs (partie bouclée en moins de 10 minutes), tout en offrant un défi géométrique captivant.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">2. Mécanique Cinétique et Faits Notables</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Le Plateau Mouvant :</span> L'originalité suprême d'Orbito réside dans ses deux orbites concentriques (interne et externe) qui pivotent dans le sens antihoraire.
            </li>
            <li>
              <span className="text-white block mb-1">Victoire « Après » le Bouton :</span> On ne gagne pas au moment de poser sa bille, mais impérativement après avoir pressé le bouton central ! Si le déplacement désaligne votre rangée, le coup est manqué. Inversement, la rotation peut créer votre alignement gagnant !
            </li>
            <li>
              <span className="text-white block mb-1">Le Sabotage :</span> Au début de votre tour, vous pouvez faire glisser une bille adverse vers une case adjacente vide afin de contrecarrer ses intentions.
            </li>
            <li>
              <span className="text-white block mb-1">Adaptabilité Absolue :</span> À la différence d'un Puissance 4 statique, la configuration change à chaque instant, invitant à anticiper la rotation du plateau avec un coup d'avance.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">3. Règles Clés en Bref</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Objectif :</span> Aligner 4 billes de sa couleur (horizontalement, verticalement ou en diagonale).
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2">
            <li>(Optionnel) Déplacez une bille adverse d'une case adjacente vide.</li>
            <li>Placez une de vos billes sur une case libre.</li>
            <li>Pressez le bouton central Orbito : toutes les billes glissent d'un cran sur leur orbite !</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">4. Consécration et Prix Mensa Select</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Récompensé par le prestigieux label <strong className="text-white">Mensa Select</strong> aux États-Unis, Orbito s'est imposé comme une référence incontournable du jeu abstrait accessible et profond.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            C'est un support extraordinaire pour entraîner la gymnastique de rotation mentale dans l'espace.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">1. Autor und Verlag</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Orbito wurde von <strong className="text-white">Daniel Quodbach</strong> erfunden und von <strong className="text-white">FlexiQ Games</strong> veröffentlicht, einem belgischen Spieleverlag, der sich auf Titel zur Förderung kognitiver Flexibilität spezialisiert hat.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Es zählt zu den schnellen modernen Abstrakten (Partien dauern meist unter 10 Minuten), fordert aber maximale räumliche Vorstellungskraft.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">2. Rotationsmechanik und Kurioses</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Dynamisches Schiebebrett:</span> Das Markenzeichen von Orbito sind die zwei konzentrischen Kreisbahnen (innen und außen), auf denen sich alle Kugeln gegen den Uhrzeigersinn drehen.
            </li>
            <li>
              <span className="text-white block mb-1">Sieg „nach“ dem Knopfdruck:</span> Man gewinnt nicht beim Ablegen der Kugel, sondern erst nach Betätigung des Knopfes. Zerstört die Drehung eine 4er-Reihe, gilt die Partie nicht als gewonnen. Umgekehrt kann der Knopf eine Siegesreihe erst bilden!
            </li>
            <li>
              <span className="text-white block mb-1">Die Sabotage-Phase:</span> Zu Beginn des Zuges darf man eine gegnerische Kugel auf ein freies Nachbarfeld verschieben, um drohende Viererreihen im Keim zu ersticken.
            </li>
            <li>
              <span className="text-white block mb-1">Extreme Flexibilität:</span> Im Gegensatz zu Vier Gewinnt ändert sich das Spielfeld mit jedem Zug, was ständiges Vorausschauen erfordert.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">3. Spielablauf auf einen Blick</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Ziel:</span> Eine Reihe aus 4 eigenen Kugeln bilden (horizontal, vertikal oder diagonal).
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-2">
            <li>(Optional) Eine gegnerische Kugel auf ein freies Nachbarfeld schieben.</li>
            <li>Eine eigene Kugel in ein freies Feld einsetzen.</li>
            <li>Den zentralen Orbito-Knopf drücken: Alle Kugeln wandern einen Schritt weiter!</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-pink-400 uppercase mb-2 tracking-wider">4. Mensa Select Auszeichnung</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Ausgezeichnet mit dem renommierten <strong className="text-white">Mensa Select</strong> Award in den USA, begeistert Orbito Denkspieler rund um den Globus durch simple Regeln und verblüffende Spieltiefe.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Ein herausragendes Training für die mentale Rotation im Raum – ideal für Taktiker, Logiker und Programmierer.
          </p>
        </div>
      </div>
    )
  },
  pente: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">1. L'invenzione in pizzeria</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            A differenza di molti giochi astratti che hanno radici antiche, il Pente è stato creato nel 1977 da <strong className="text-white">Gary Gabrel</strong>. La storia della sua invenzione è celebre e singolare:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Il Luogo:</span> Gabrel lavorava come lavapiatti (e poi come cameriere e manager) presso la <em>Hideaway Pizza</em> a Stillwater, Oklahoma.
            </li>
            <li>
              <span className="text-white block mb-1">L'Ispirazione:</span> Durante le pause, giocava con i colleghi a vari giochi della famiglia del Gomoku e del Ninuki-renju. Trovandoli troppo complessi o lenti per il gusto occidentale, decise di semplificarne le regole per renderlo più dinamico e adatto a un ambiente conviviale.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">2. Perché si chiama "Pente"?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Il nome deriva dalla parola greca <strong className="text-white">πέντε (pénte)</strong>, che significa "cinque". Questo numero è la chiave di tutto il gioco, poiché ci sono due modi principali per vincere:
          </p>
          <ul className="list-disc pl-5 mt-4 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>Allineare cinque pietre del proprio colore in fila continua (orizzontale, verticale o diagonale).</li>
            <li>Effettuare cinque catture (ogni cattura consiste nell'intrappolare una coppia di pietre avversarie tra due delle proprie).</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">3. Notizie curiose e aneddoti</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Un Successo da Pizzeria:</span> Prima di diventare un fenomeno commerciale, il Pente veniva giocato dai clienti della Hideaway Pizza direttamente sulle tovaglie a scacchi mentre aspettavano la pizza. Ancora oggi in quel locale il Pente è un'istituzione!
            </li>
            <li>
              <span className="text-white block mb-1">Il Furgone GMC:</span> Inizialmente Gabrel propose il gioco a dieci case editrici e fu respinto da tutte. Fondò così la <em>Pente Games, Inc.</em>, vendendo le scatole dal retro del suo furgone GMC viaggiando per tutto il sud-ovest americano.
            </li>
            <li>
              <span className="text-white block mb-1">Il Boom Anni '80:</span> Nel 1983 Gabrel vendette i diritti alla <em>Parker Brothers</em> per milioni di dollari. Si disputarono campionati mondiali con premi in denaro molto consistenti.
            </li>
            <li>
              <span className="text-white block mb-1">La Variante Plus:</span> Più tardi fu introdotto Pente Plus con speciali "Power Stones" capaci di catturare pietre singole o alterare la griglia.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">4. Il legame con il passato</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Il Pente è legato al <em>Ninuki-Renju</em> giapponese. La geniale intuizione di Gary Gabrel fu eliminare le pesanti restrizioni d'apertura del Renju classico e porre la cattura delle coppie al centro della scena, trasformando un gioco posizionale in una sfida d'attacco fulminea.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Oggi il Pente è un classico senza tempo: si spiega in un minuto, ma richiede grande concentrazione per essere dominato.
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">1. The Pizzeria Invention</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Unlike ancient abstracts, Pente was created in 1977 by <strong className="text-white">Gary Gabrel</strong>. The lore surrounding its inception has become tabletop legend:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">The Setting:</span> Gabrel was working as a dishwasher (and later waiter and manager) at <em>Hideaway Pizza</em> in Stillwater, Oklahoma.
            </li>
            <li>
              <span className="text-white block mb-1">The Spark:</span> On breaks, staff played Gomoku and Ninuki-renju. Finding them either too slow or encumbered by rigid opening prohibitions, Gabrel streamlined the capture rules to deliver an energetic, social tabletop duel.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">2. Why the Name "Pente"?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            The name comes from the Greek word <strong className="text-white">πέντε (pénte)</strong>, meaning "five". Five is the golden number governing both victory paths:
          </p>
          <ul className="list-disc pl-5 mt-4 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>Aligning five stones of your color in an unbroken orthogonal or diagonal line.</li>
            <li>Executing five pair captures (bracket a pair of enemy stones between two of your own).</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">3. Trivia &amp; The GMC Van Journey</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">From Pizza Cloth to Phenomenon:</span> Early on, Hideaway Pizza patrons played on checkered vinyl tablecloths while waiting for orders. Pente remains a celebrated institution at the restaurant.
            </li>
            <li>
              <span className="text-white block mb-1">Ten Rejections &amp; The GMC Van:</span> Ten major board game publishers rejected Gabrel's prototypes. Undeterred, he formed <em>Pente Games, Inc.</em>, selling hand-assembled sets out of the back of his GMC van throughout the American Southwest.
            </li>
            <li>
              <span className="text-white block mb-1">The 1980s Explosion:</span> In 1983, Gabrel sold the publishing rights to <em>Parker Brothers</em> for millions, catalyzing high-stakes televised World Championships.
            </li>
            <li>
              <span className="text-white block mb-1">Pente Plus:</span> In 2004, Pente Plus introduced specialty "Power Stones" capable of capturing single stones and altering standard capture geography.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">4. Eastern Heritage Modernized</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Pente shares close lineage with Japanese <em>Ninuki-Renju</em>. Gabrel's breakthrough was eliminating confusing opening restrictions, elevating pair-snatching captures to center stage and converting a defensive positional puzzle into a lightning-quick tactical clash.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Today Pente stands as an enduring American classic: taught in thirty seconds, but demanding sharp tactical awareness to master.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">1. La Invención en la Pizzería</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            A diferencia de otros juegos milenarios, Pente fue creado en 1977 por <strong className="text-white">Gary Gabrel</strong> en una de las anécdotas más entrañables de la historia del ocio moderno:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">El Escenario:</span> Gabrel trabajaba como friegaplatos (y luego camarero y encargado) en la emblemática <em>Hideaway Pizza</em> de Stillwater, Oklahoma.
            </li>
            <li>
              <span className="text-white block mb-1">La Chispa:</span> En sus descansos jugaba con sus compañeros a variantes de Gomoku y Ninuki-renju. Al encontrarlos excesivamente lentos o con aperturas demasiado rígidas, simplificó la captura de parejas para crear un duelo vertiginoso y festivo.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">2. ¿Por qué se llama "Pente"?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            El nombre procede de la palabra griega <strong className="text-white">πέντε (pénte)</strong>, que significa "cinco". Este número es el pilar sagrado del juego a través de sus dos condiciones de victoria:
          </p>
          <ul className="list-disc pl-5 mt-4 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>Alinear 5 piedras continuas de tu color (en horizontal, vertical o diagonal).</li>
            <li>Realizar 5 capturas (atrapar un par de piedras enemigas entre dos de las tuyas).</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">3. Anécdotas y la Furgoneta GMC</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">De los Manteles al Mundo:</span> Los clientes de la pizzería jugaban sobre manteles de cuadros mientras se horneaban las pizzas. Hoy Pente es una auténtica leyenda viva en ese restaurante.
            </li>
            <li>
              <span className="text-white block mb-1">Diez Rechazos y la Furgoneta GMC:</span> Diez grandes editoriales rechazaron el juego. Gabrel fundó <em>Pente Games, Inc.</em> y vendió miles de copias directamente desde la parte trasera de su furgoneta GMC por todo el suroeste estadounidense.
            </li>
            <li>
              <span className="text-white block mb-1">El Boom de los Años 80:</span> En 1983 vendió los derechos a <em>Parker Brothers</em> por millones de dólares, organizándose torneos internacionales con suculentos premios en metálico.
            </li>
            <li>
              <span className="text-white block mb-1">Pente Plus:</span> Posteriormente vio la luz Pente Plus con piedras de poder capaces de atrapar piezas individuales.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">4. La Herencia Oriental Reinventada</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Pente desciende directamente del <em>Ninuki-Renju</em> japonés. La gran intuición de Gary Gabrel consistió en suprimir las restricciones iniciales del Renju tradicional para ensalzar la captura de pares, convirtiendo una batalla posicional densa en un emocionante duelo relámpago.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Se aprende en un minuto, pero ofrece una diversión inagotable a cualquier nivel.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">1. L'Invention en Pizzeria</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Contrairement aux vénérables jeux millénaires, Pente a été conçu en 1977 par <strong className="text-white">Gary Gabrel</strong> dans des circonstances devenues cultes :
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Le Lieu :</span> Gabrel travaillait comme plongeur (puis serveur et gérant) chez <em>Hideaway Pizza</em> à Stillwater, dans l'Oklahoma.
            </li>
            <li>
              <span className="text-white block mb-1">L'Étincelle :</span> Pendant ses pauses, le personnel jouait au Gomoku et au Ninuki-renju. Trouvant les ouvertures trop rigides, Gabrel simplifia la prise par paires pour offrir un affrontement rapide et festif.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">2. D'où vient le mot "Pente" ?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Le nom provient du grec <strong className="text-white">πέντε (pénte)</strong>, qui signifie « cinq ». Ce chiffre gouverne les deux voies de victoire :
          </p>
          <ul className="list-disc pl-5 mt-4 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>Aligner 5 pierres consécutives de sa couleur (ligne, colonne ou diagonale).</li>
            <li>Réaliser 5 captures de paires adverses prises en tenaille.</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">3. Anecdotes et la Camionnette GMC</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Des Nappes aux Tournois :</span> Les clients jouaient sur les nappes à carreaux en attendant leurs pizzas. Pente est encore aujourd'hui un emblème du restaurant.
            </li>
            <li>
              <span className="text-white block mb-1">Dix Refus et la Camionnette :</span> Rejeté par dix éditeurs renommés, Gabrel fonda <em>Pente Games, Inc.</em> et vendit ses boîtes à l'arrière d'un van GMC à travers le Sud-Ouest américain.
            </li>
            <li>
              <span className="text-white block mb-1">Le Boom des Années 1980 :</span> En 1983, Parker Brothers lui racheta les droits pour des millions de dollars, ouvrant la voie à des championnats du monde très suivis.
            </li>
            <li>
              <span className="text-white block mb-1">La Variante Plus :</span> Plus tard, Pente Plus introduisit des pierres de puissance spéciales.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">4. L'Héritage Asiatique Réinventé</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Pente descend du <em>Ninuki-Renju</em> japonais. L'idée phare de Gabrel fut d'éliminer les restrictions complexes pour privilégier la prise de paires spectaculaire.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Un classique accessible en une minute, offrant un plaisir tactique sans cesse renouvelé.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">1. Die Erfindung in der Pizzeria</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Im Unterschied zu uralten Denksportarten entstand Pente erst 1977 durch <strong className="text-white">Gary Gabrel</strong>. Seine Entstehungsgeschichte ist pure Spielkultur:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Der Schauplatz:</span> Gabrel arbeitete als Tellerwäscher (später Kellner und Restaurantleiter) bei <em>Hideaway Pizza</em> in Stillwater, Oklahoma.
            </li>
            <li>
              <span className="text-white block mb-1">Die Inspiration:</span> In den Pausen spielten die Mitarbeiter Gomoku und Ninuki-Renju. Da ihm die klassischen Eröffnungsverbote zu zäh waren, vereinfachte er die Schlagregeln für flotte, gesellige Runden.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">2. Warum heißt es "Pente"?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Der Name leitet sich vom griechischen Wort <strong className="text-white">πέντε (pénte)</strong> für „fünf“ ab. Diese Zahl entscheidet über den Sieg:
          </p>
          <ul className="list-disc pl-5 mt-4 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>5 eigene Steine in ununterbrochener Reihe platzieren (horizontal, vertikal oder diagonal).</li>
            <li>5 gegnerische Steinpaare schlagen (ein gegnerisches Paar zwischen zwei eigenen Steinen einklemmen).</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">3. Anekdoten und der GMC-Van</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Von der Tischdecke zur Weltbühne:</span> Gäste spielten während der Wartezeit auf karierten Tischdecken. Bis heute ist Pente dort Kult.
            </li>
            <li>
              <span className="text-white block mb-1">Zehn Absagen und der GMC-Van:</span> Zehn Verlage lehnten sein Spiel ab. Gabrel gründete <em>Pente Games, Inc.</em> und verkaufte die Spiele aus dem Kofferraum seines GMC-Lieferwagens quer durch den US-Südwesten.
            </li>
            <li>
              <span className="text-white block mb-1">Der 80er-Jahre-Boom:</span> 1983 kaufte Parker Brothers die Rechte für Millionen, woraufhin hochdotierte Weltmeisterschaften ausgetragen wurden.
            </li>
            <li>
              <span className="text-white block mb-1">Pente Plus:</span> Später erschien Pente Plus mit Power-Steinen, die Einzelsteine schlagen können.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-teal-400 uppercase mb-2 tracking-wider">4. Fernöstliche Wurzeln modernisiert</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Pente basiert auf dem japanischen <em>Ninuki-Renju</em>. Gabrels Coup war das Fokussieren auf das packende Paarschlagen, was das Spiel rasant und intuitiv machte.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Ein genialer Klassiker: in einer Minute gelernt, aber lebenslang faszinierend.
          </p>
        </div>
      </div>
    )
  },
  shobu: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">1. Chi lo ha inventato?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Shōbu è stato ideato da <strong className="text-white">Manolis Vondikakis</strong> e <strong className="text-white">Jamie Sajdak</strong> ed è stato pubblicato per la prima volta nel 2019 dalla casa editrice americana <strong className="text-white">Smirk &amp; Dagger Games</strong> (sotto la linea dedicata agli astratti, <em>Smirk &amp; Laughter</em>).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Nonostante sembri un gioco vecchio di secoli, Shōbu è a tutti gli effetti un'opera di game design contemporanea, creata per unire l'eleganza estetica dell'Oriente alla severità tattica dei grandi classici combinatori.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">2. La "Leggenda" delle origini e il marketing</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Al momento dell'uscita, gli autori e l'editore decisero di creare un alone di mistero attorno al gioco: nel regolamento originale veniva narrata la finta leggenda di un antico manoscritto giapponese ritrovato in un monastero montano, che descriveva un'antica disciplina per allenare la mente dei guerrieri.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Questa trovata di marketing è stata così efficace che ancora oggi moltissimi giocatori e recensori credono erroneamente che Shōbu sia un gioco tradizionale giapponese tramandato nei secoli, paragonabile al Go o allo Shogi!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">3. Cosa significa "Shobu"?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La parola giapponese <strong className="text-white">Shōbu (勝負)</strong> è formata da due ideogrammi: <em>Shō (勝)</em> che significa "vincere" e <em>Bu (負)</em> che significa "perdere". Nel suo insieme si traduce come "vittoria o sconfitta", "gara", "sfida", "lotta all'ultimo sangue". Nelle arti marziali e nello sport giapponese, Shōbu indica il momento decisivo dell'incontro, il punto di svolta in cui si determina il vincitore.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">4. Una scelta di materiali coraggiosa</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            La versione fisica di Shōbu si distingue nel panorama moderno per il rifiuto totale della plastica:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-3">
            <li><span className="text-white">I 4 tabelloni:</span> Quattro blocchi quadrati di legno naturale non verniciato, due di legno chiaro e due di legno scuro.</li>
            <li><span className="text-white">Le 32 pedine:</span> Vere pietre fluviali levigate dall'acqua, 16 bianche e 16 nere, ciascuna con forma e peso leggermente unici.</li>
            <li><span className="text-white">Il divisore:</span> Una semplice corda di canapa naturale posta al centro per dividere i due territori dei giocatori.</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">5. L'effetto "Anti-Frustrazione" (La rimonta è possibile)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La meccanica a doppio movimento (la mossa passiva determina la direzione della mossa aggressiva) crea una dinamica unica: chi è in vantaggio su una plancia non può infierire all'infinito perché deve trovare mosse legali anche sulle altre plance. Questo meccanismo permette rimonte spettacolari fino all'ultimo secondo, evitando che la partita sia decisa nelle prime mosse.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">6. Informazione Perfetta e Zero Alea</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Shōbu appartiene alla categoria più pura dei giochi combinatori astratti: non ci sono dadi, carte pescate né elementi nascosti. Entrambi i giocatori vedono l'intera situazione tattica in ogni istante. L'unico elemento decisivo è la capacità di calcolo multidimensionale attraverso le quattro plance contemporaneamente.
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">1. Who Invented It?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Shōbu was designed by <strong className="text-white">Manolis Vondikakis</strong> and <strong className="text-white">Jamie Sajdak</strong>, published in 2019 by American publisher <strong className="text-white">Smirk &amp; Dagger Games</strong> under their dedicated abstract games imprint, <em>Smirk &amp; Laughter</em>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Although it feels centuries old, Shōbu is a masterwork of 21st-century modern game design, deliberately engineered to combine Eastern minimalist aesthetics with strict combinatorial depth.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">2. The "Legend" and Marketing Brilliance</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Upon release, the designers and publisher created an intentional aura of ancient mystique: the rulebook included a fictional legend about an ancient Japanese manuscript discovered in a remote monastery, supposedly detailing a meditation duel for martial artists.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            This clever lore was so persuasive that to this day many players and reviewers mistakenly believe Shōbu is an authentic centuries-old Japanese tradition like Go or Shogi!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">3. What Does "Shobu" Mean?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            The Japanese word <strong className="text-white">Shōbu (勝負)</strong> consists of two kanji: <em>Shō (勝)</em> meaning "to win" and <em>Bu (負)</em> meaning "to lose". Together, it translates as "victory or defeat", "contest", or "decisive duel". In Japanese martial arts, Shōbu marks the climactic moment of a match where fate is settled.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">4. Organic Materials &amp; Tactile Feel</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            The physical edition of Shōbu is beloved for completely rejecting plastic components:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-3">
            <li><span className="text-white">The 4 Boards:</span> Four natural unpainted wooden square boards, two in light wood and two in dark wood.</li>
            <li><span className="text-white">The 32 Stones:</span> Genuine river stones smoothed by natural currents, 16 white and 16 black, each unique in grain and weight.</li>
            <li><span className="text-white">The Divider:</span> A simple natural hemp rope placed across the center dividing player territories.</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">5. The "Anti-Snowball" Catch-Up Dynamic</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            The core engine—where a passive move on your home board dictates the vector of an aggressive push across opposite boards—prevents dominant leaders from relentlessly crushing a single sector. Because you must execute legal moves across varying boards, dramatic comebacks remain viable until the final push.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">6. Perfect Information &amp; Zero Luck</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Shōbu belongs to the purest echelon of deterministic combinatorial abstracts: no dice, no card draws, and zero fog of war. Both players share total tactical transparency, relying solely on multi-board calculation and positional foresight.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">1. ¿Quién lo inventó?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Shōbu fue creado por <strong className="text-white">Manolis Vondikakis</strong> y <strong className="text-white">Jamie Sajdak</strong>, y publicado en 2019 por la editorial estadounidense <strong className="text-white">Smirk &amp; Dagger Games</strong> (bajo su sello especializado en juegos abstractos, <em>Smirk &amp; Laughter</em>).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            A pesar de aparentar siglos de antigüedad, Shōbu es un diseño contemporáneo del siglo XXI concebido para fusionar el minimalismo estético oriental con el rigor táctico de los grandes clásicos abstractos.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">2. La "Leyenda" de sus orígenes y el marketing</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            En su lanzamiento, los diseñadores y la editorial envolvieron el juego en un halo de misticismo: el manual original relataba la falsa leyenda de un antiguo manuscrito japonés hallado en un monasterio remoto que describía un duelo mental milenario para guerreros.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Esta ingeniosa estrategia de marketing tuvo tanto éxito que aún hoy infinidad de jugadores y críticos creen equivocadamente que Shōbu es un juego milenario tradicional japonés al nivel del Go o el Shogi.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">3. ¿Qué significa "Shobu"?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            El término japonés <strong className="text-white">Shōbu (勝負)</strong> se compone de dos kanjis: <em>Shō (勝)</em>, que significa "vencer", y <em>Bu (負)</em>, que significa "perder". En conjunto se traduce como "victoria o derrota", "combate decisivo" o "desafío". En las artes marciales japonesas, Shōbu designa el instante decisivo de un combate donde se resuelve el destino de la contienda.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">4. Materiales naturales y experiencia táctil</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            La edición física de Shōbu destaca por prescindir por completo del plástico:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-3">
            <li><span className="text-white">Los 4 tableros:</span> Cuatro bloques cuadrados de madera natural sin barnizar, dos de tono claro y dos oscuros.</li>
            <li><span className="text-white">Las 32 piedras:</span> Auténticos cantos rodados de río pulidos por el agua, 16 blancos y 16 negros, cada uno con peso y tacto únicos.</li>
            <li><span className="text-white">El divisor:</span> Una soga de cáñamo natural dispuesta en el centro para delimitar el territorio de cada jugador.</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">5. Mecánica anti-frustración y remontadas épicas</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La innovadora mecánica de doble movimiento (donde tu movimiento pasivo dicta la dirección del empuje agresivo) impide que un jugador con ventaja arrase impunemente. Al estar obligado a encontrar movimientos legales en tableros diferentes, las remontadas son siempre posibles hasta el último instante.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">6. Información perfecta y cero azar</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Shōbu pertenece al escalón más puro de los juegos combinatorios abstractos: sin dados, sin cartas ni niebla de combate. Ambos jugadores disfrutan de total transparencia posicional, premiando la capacidad de cálculo y la visión global a través de los 4 tableros.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">1. Qui l'a inventé ?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Shōbu a été conçu par <strong className="text-white">Manolis Vondikakis</strong> et <strong className="text-white">Jamie Sajdak</strong>, et publié en 2019 par la maison d'édition américaine <strong className="text-white">Smirk &amp; Dagger Games</strong> (sous leur label dédié aux jeux abstraits, <em>Smirk &amp; Laughter</em>).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Bien qu'il semble issu d'une tradition séculaire, Shōbu est un chef-d'œuvre contemporain né au XXIe siècle, créé pour unir le minimalisme zen à la profondeur tactique des plus grands classiques combinatoires.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">2. La "Légende" des origines et coup de génie marketing</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Lors de sa sortie, les auteurs créèrent une aura de mystère : le livret de règles racontait la fausse légende d'un antique manuscrit japonais découvert dans un monastère isolé, décrivant un duel mental d'entraînement pour guerriers.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Cette astuce fut si convaincante qu'aujourd'hui encore, de nombreux passionnés et critiques pensent à tort que Shōbu est un jeu traditionnel millénaire comme le Go ou le Shogi !
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">3. Que signifie "Shobu" ?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Le mot japonais <strong className="text-white">Shōbu (勝負)</strong> réunit deux kanjis : <em>Shō (勝)</em> qui signifie « gagner » et <em>Bu (負)</em> qui signifie « perdre ». L'ensemble se traduit par « victoire ou défaite », « duel sans merci » ou « confrontation décisive ». Dans les arts martiaux, Shōbu désigne le moment clé qui scelle l'issue du combat.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">4. Matériaux nobles et toucher organique</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            L'édition physique de Shōbu fascine par son rejet absolu du plastique :
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-3">
            <li><span className="text-white">Les 4 plateaux :</span> Quatre carrés de bois naturel brut, deux en bois clair et deux en bois sombre.</li>
            <li><span className="text-white">Les 32 pierres :</span> D'authentiques galets de rivière polis par les courants, 16 blancs et 16 noirs, au grain unique.</li>
            <li><span className="text-white">La séparation :</span> Une corde en chanvre naturel tendue au centre séparant les deux camps.</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">5. Dynamique anti-frustration et retournements spectaculaires</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Le mécanisme à double coup (le déplacement passif sur votre camp dicte le vecteur de la poussée agressive ailleurs) empêche un joueur dominant de s'acharner sur un seul plateau. Cela offre des opportunités de remontée fulgurantes jusqu'au dernier instant.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">6. Information parfaite et zéro hasard</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Shōbu s'inscrit au panthéon des jeux combinatoires purs : aucun dé, aucune carte et aucun brouillard de guerre. Tout repose exclusivement sur la vision d'ensemble et le calcul géométrique à travers les 4 plateaux.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">1. Wer hat es erfunden?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Shōbu wurde von <strong className="text-white">Manolis Vondikakis</strong> und <strong className="text-white">Jamie Sajdak</strong> entworfen und 2019 vom amerikanischen Verlag <strong className="text-white">Smirk &amp; Dagger Games</strong> (unter der Abstrakt-Linie <em>Smirk &amp; Laughter</em>) veröffentlicht.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Obwohl es wie ein jahrhundertealtes Kulturgut wirkt, ist Shōbu ein modernes Werk des 21. Jahrhunderts, das fernöstliche Ästhetik mit der kompromisslosen Tiefe klassischer Strategiespiele verbindet.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">2. Die "Legende" und geniales Marketing</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Zur Veröffentlichung schufen die Autoren eine bewusste Legende: Das Regelheft erzählte die fiktive Geschichte einer alten Schriftrolle aus einem abgelegenen japanischen Kloster, die ein mentales Duell für Samurai beschrieb.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Dieser Marketing-Coup war so überzeugend, dass bis heute viele Spieler fälschlicherweise glauben, Shōbu sei ein uraltes Traditionsspiel wie Go oder Shogi!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">3. Was bedeutet "Shobu"?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Das japanische Wort <strong className="text-white">Shōbu (勝負)</strong> besteht aus zwei Schriftzeichen: <em>Shō (勝)</em> für „siegen“ und <em>Bu (負)</em> für „verlieren“. Zusammen bedeutet es „Sieg oder Niederlage“, „Wettkampf“ oder „entscheidendes Duell“. Im japanischen Kampfsport bezeichnet Shōbu den alles entscheidenden Wendepunkt.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">4. Naturmaterialien und haptische Eleganz</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Die physische Ausgabe von Shōbu verzichtet komplett auf Kunststoff:
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-3">
            <li><span className="text-white">Die 4 Bretter:</span> Vier massive, unbehandelte Holzquadrate (zwei hell, zwei dunkel).</li>
            <li><span className="text-white">Die 32 Steine:</span> Echte, vom Flusswasser geschliffene Naturkiesel (16 weiße, 16 schwarze) mit individueller Haptik.</li>
            <li><span className="text-white">Die Trennlinie:</span> Ein natürliches Hanfseil, das die Territorien beider Spieler trennt.</li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">5. Anti-Frust-Mechanik und Aufholjagden</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Durch die Zweischritt-Mechanik (der passive Zug diktiert den Vektor des aggressiven Schubs) kann ein dominierender Spieler nicht endlos auf einem einzigen Brett wüten. Da auf verschiedenen Brettern Züge möglich sein müssen, sind spektakuläre Wendungen bis zuletzt garantiert.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-2 tracking-wider">6. Perfekte Information ohne Zufall</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Shōbu gehört zur reinsten Kategorie deterministischer Abstrakter: keine Würfel, keine Karten und kein verdecktes Spiel. Beide Kontrahenten sehen jederzeit alle Optionen glasklar vor sich – es zählt allein die multidimensionale Berechnung über alle 4 Bretter.
          </p>
        </div>
      </div>
    )
  },
  onitama: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Onitama è un gioco astratto per due giocatori creato dal designer giapponese Shimpei Sato nel 2014. Fu inizialmente pubblicato in Giappone e successivamente portato sul mercato internazionale da Arcane Wonders. Il tema richiama le scuole tradizionali di arti marziali giapponesi: ogni giocatore controlla un Maestro e quattro Allievi che si affrontano in un dojo.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La particolarità di Onitama è che le mosse non dipendono dai pezzi, ma dalle carte tecnica. Ogni partita utilizza soltanto 5 carte scelte casualmente tra 16 disponibili, rendendo ogni sfida diversa dalla precedente.
          </p>
        </div>
        
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Da dove nasce l'idea?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Molti appassionati lo definiscono "gli scacchi moderni", ma in realtà Onitama prende una strada molto diversa. Negli scacchi ogni pezzo ha movimenti propri; in Onitama tutti i pezzi possono usare le stesse tecniche, rappresentate da animali come Tigre, Drago, Scimmia, Gru o Cinghiale. L'ispirazione deriva dalle diverse scuole e forme delle arti marziali orientali.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La meccanica più originale è lo scambio continuo delle carte: quando usi una tecnica, la passi all'avversario. Questo significa che devi pensare non solo alla tua mossa, ma anche a ciò che stai consegnando al tuo rivale.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Curiosità interessanti</h3>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🥋 Il nome "Onitama"</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Non esiste una spiegazione ufficiale universalmente accettata del significato del nome. Molti ritengono che richiami parole giapponesi legate agli spiriti ("oni") e all'anima ("tama"), contribuendo all'atmosfera mistica del gioco, ma gli autori non hanno mai confermato un'etimologia precisa.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">♟️ Due modi per vincere</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Puoi vincere:
          </p>
          <ul className="text-sm font-bold text-slate-300 leading-relaxed mb-3 list-disc pl-5">
            <li>catturando il Maestro avversario (Way of the Stone);</li>
            <li>portando il tuo Maestro nel tempio nemico (Way of the Stream).</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Questa doppia condizione crea situazioni tattiche molto diverse da quelle degli scacchi.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🎲 Informazioni perfette</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Come negli scacchi e nel Go, non esiste fortuna durante la partita. Dopo il sorteggio iniziale delle carte, tutto dipende esclusivamente dalle decisioni dei giocatori.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">📏 Un campo di battaglia minuscolo</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            La plancia è solo 5×5 caselle. Nonostante le dimensioni ridotte, il gioco offre una profondità strategica sorprendente e partite che durano spesso appena 15-20 minuti.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🏆 Numerosi premi e nomination</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Fin dalla sua uscita Onitama è stato candidato a diversi premi dedicati ai giochi astratti ed è diventato uno dei titoli più apprezzati dagli amanti dei giochi strategici per due giocatori.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Perché è diventato così popolare?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Perché riesce in una cosa rarissima: offre la profondità di un grande gioco astratto con regole spiegabili in meno di cinque minuti. Molti lo usano come alternativa agli scacchi quando desiderano una partita intensa ma breve.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In effetti, tra gli appassionati di giochi astratti moderni, Onitama è spesso considerato uno dei migliori titoli "entry-level" mai realizzati: semplice da insegnare, elegante da vedere e sorprendentemente profondo da giocare.
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Onitama is a two-player abstract strategy game created by Japanese designer Shimpei Sato in 2014. It was initially released in Japan and later brought to the international market by Arcane Wonders. The theme evokes traditional Japanese martial arts schools: each player controls a Master and four Students clashing in a dojo.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            What makes Onitama unique is that moves do not depend on the pieces, but on technique cards. Every game uses only 5 randomly selected cards out of 16 available, making each contest different from the last.
          </p>
        </div>
        
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Where did the idea come from?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Many fans call it "modern chess", but Onitama takes a very different path. In chess, each piece has its own moves; in Onitama, all pieces can use the same techniques, represented by animals like Tiger, Dragon, Monkey, Crane, or Boar. The inspiration comes from various Eastern martial arts schools and forms.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            The most original mechanic is the continuous exchange of cards: when you use a technique, you pass it to your opponent. This means you must think not only about your move, but also about what you are handing to your rival.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Interesting facts</h3>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🥋 The name "Onitama"</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            There is no universally accepted official explanation for the name's meaning. Many believe it evokes Japanese words related to spirits ("oni") and the soul ("tama"), contributing to the game's mystical atmosphere, but the authors have never confirmed a precise etymology.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">♟️ Two ways to win</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            You can win by:
          </p>
          <ul className="text-sm font-bold text-slate-300 leading-relaxed mb-3 list-disc pl-5">
            <li>capturing the opponent's Master (Way of the Stone);</li>
            <li>moving your Master into the enemy temple (Way of the Stream).</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            This dual condition creates very different tactical situations compared to chess.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🎲 Perfect information</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            As in chess and Go, there is no luck involved during the game. After the initial random selection of cards, everything depends entirely on the players' decisions.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">📏 A tiny battlefield</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            The board is only 5x5 squares. Despite its small size, the game offers surprising strategic depth and matches that often last just 15-20 minutes.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🏆 Numerous awards and nominations</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Since its release, Onitama has been nominated for several awards dedicated to abstract games and has become one of the most beloved titles by fans of strategic two-player games.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Why has it become so popular?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Because it achieves something very rare: it offers the depth of a great abstract game with rules that can be explained in under five minutes. Many use it as an alternative to chess when they want an intense but short match.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In fact, among fans of modern abstract games, Onitama is often considered one of the best "entry-level" titles ever made: simple to teach, elegant to look at, and surprisingly profound to play.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Onitama est un jeu de stratégie abstrait pour deux joueurs créé par le designer japonais Shimpei Sato en 2014. Il a d'abord été publié au Japon, puis introduit sur le marché international par Arcane Wonders. Le thème évoque les écoles traditionnelles d'arts martiaux japonais : chaque joueur contrôle un Maître et quatre Élèves s'affrontant dans un dojo.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La particularité d'Onitama est que les déplacements ne dépendent pas des pièces, mais des cartes de technique. Chaque partie n'utilise que 5 cartes choisies au hasard parmi 16 disponibles, rendant chaque affrontement différent du précédent.
          </p>
        </div>
        
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">D'où vient l'idée ?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            De nombreux fans l'appellent "les échecs modernes", mais Onitama prend un chemin très différent. Aux échecs, chaque pièce a ses propres mouvements ; dans Onitama, toutes les pièces peuvent utiliser les mêmes techniques, représentées par des animaux comme le Tigre, le Dragon, le Singe, la Grue ou le Sanglier. L'inspiration vient de diverses écoles et formes d'arts martiaux orientaux.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La mécanique la plus originale est l'échange continu de cartes : quand vous utilisez une technique, vous la passez à votre adversaire. Cela signifie que vous devez penser non seulement à votre mouvement, mais aussi à ce que vous donnez à votre rival.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Faits intéressants</h3>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🥋 Le nom "Onitama"</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Il n'y a pas d'explication officielle universellement acceptée pour la signification du nom. Beaucoup pensent qu'il évoque des mots japonais liés aux esprits ("oni") et à l'âme ("tama"), contribuant à l'atmosphère mystique du jeu, mais les auteurs n'ont jamais confirmé une étymologie précise.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">♟️ Deux façons de gagner</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Vous pouvez gagner en :
          </p>
          <ul className="text-sm font-bold text-slate-300 leading-relaxed mb-3 list-disc pl-5">
            <li>capturant le Maître adverse (Voie de la Pierre) ;</li>
            <li>déplaçant votre Maître dans le temple ennemi (Voie de l'Eau).</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Cette double condition crée des situations tactiques très différentes de celles des échecs.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🎲 Information parfaite</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Comme aux échecs et au Go, il n'y a pas de hasard pendant la partie. Après la sélection aléatoire initiale des cartes, tout dépend entièrement des décisions des joueurs.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">📏 Un champ de bataille minuscule</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Le plateau ne fait que 5x5 cases. Malgré sa petite taille, le jeu offre une profondeur stratégique surprenante et des parties qui durent souvent à peine 15 à 20 minutes.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🏆 De nombreux prix et nominations</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Depuis sa sortie, Onitama a été nominé pour plusieurs prix dédiés aux jeux abstraits et est devenu l'un des titres les plus appréciés par les fans de jeux stratégiques à deux joueurs.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Pourquoi est-il devenu si populaire ?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Parce qu'il accomplit quelque chose de très rare : il offre la profondeur d'un grand jeu abstrait avec des règles qui peuvent être expliquées en moins de cinq minutes. Beaucoup l'utilisent comme alternative aux échecs lorsqu'ils souhaitent une partie intense mais courte.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            En fait, parmi les fans de jeux abstraits modernes, Onitama est souvent considéré comme l'un des meilleurs titres "d'entrée de gamme" jamais créés : simple à enseigner, élégant à regarder et étonnamment profond à jouer.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Onitama ist ein abstraktes Strategiespiel für zwei Spieler, das der japanische Designer Shimpei Sato im Jahr 2014 entwickelt hat. Es wurde zunächst in Japan veröffentlicht und später von Arcane Wonders auf den internationalen Markt gebracht. Das Thema erinnert an traditionelle japanische Kampfsportschulen: Jeder Spieler kontrolliert einen Meister und vier Schüler, die in einem Dojo gegeneinander antreten.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Das Besondere an Onitama ist, dass die Züge nicht von den Figuren abhängen, sondern von Technikkarten. Jedes Spiel nutzt nur 5 zufällig ausgewählte Karten von 16 verfügbaren, was jede Herausforderung anders macht als die vorherige.
          </p>
        </div>
        
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Woher kam die Idee?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Viele Fans nennen es "modernes Schach", aber Onitama geht einen ganz anderen Weg. Im Schach hat jede Figur ihre eigenen Züge; in Onitama können alle Figuren dieselben Techniken verwenden, dargestellt durch Tiere wie Tiger, Drache, Affe, Kranich oder Wildschwein. Die Inspiration stammt von verschiedenen östlichen Kampfsportschulen und -formen.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Die originellste Mechanik ist der ständige Austausch von Karten: Wenn Sie eine Technik verwenden, geben Sie sie an Ihren Gegner weiter. Das bedeutet, dass Sie nicht nur über Ihren eigenen Zug nachdenken müssen, sondern auch darüber, was Sie Ihrem Rivalen übergeben.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Interessante Fakten</h3>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🥋 Der Name "Onitama"</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Es gibt keine allgemein akzeptierte offizielle Erklärung für die Bedeutung des Namens. Viele glauben, dass er an japanische Wörter erinnert, die mit Geistern ("oni") und der Seele ("tama") zusammenhängen, was zur mystischen Atmosphäre des Spiels beiträgt, aber die Autoren haben nie eine genaue Etymologie bestätigt.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">♟️ Zwei Wege zum Sieg</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Sie können gewinnen, indem Sie:
          </p>
          <ul className="text-sm font-bold text-slate-300 leading-relaxed mb-3 list-disc pl-5">
            <li>den gegnerischen Meister schlagen (Weg des Steins);</li>
            <li>Ihren Meister in den gegnerischen Tempel bewegen (Weg des Stroms).</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Diese doppelte Bedingung schafft taktische Situationen, die sich stark vom Schach unterscheiden.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🎲 Perfekte Information</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Wie im Schach und Go gibt es während des Spiels kein Glück. Nach der anfänglichen zufälligen Auswahl der Karten hängt alles ausschließlich von den Entscheidungen der Spieler ab.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">📏 Ein winziges Schlachtfeld</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Das Brett besteht nur aus 5x5 Feldern. Trotz seiner geringen Größe bietet das Spiel eine überraschende strategische Tiefe und Partien, die oft nur 15-20 Minuten dauern.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🏆 Zahlreiche Auszeichnungen</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Seit seiner Veröffentlichung wurde Onitama für mehrere Auszeichnungen für abstrakte Spiele nominiert und ist zu einem der beliebtesten Titel für Fans von strategischen Zweispielelspielen geworden.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Warum ist es so beliebt geworden?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Weil es etwas sehr Seltenes erreicht: Es bietet die Tiefe eines großen abstrakten Spiels mit Regeln, die in weniger als fünf Minuten erklärt werden können. Viele nutzen es als Alternative zum Schach, wenn sie sich eine intensive, aber kurze Partie wünschen.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Unter den Fans moderner abstrakter Spiele gilt Onitama oft als einer der besten "Einsteiger"-Titel, die je gemacht wurden: einfach zu lehren, elegant anzuschauen und überraschend tiefgreifend zu spielen.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Onitama es un juego de estrategia abstracto para dos jugadores creado por el diseñador japonés Shimpei Sato en 2014. Inicialmente se publicó en Japón y más tarde fue introducido en el mercado internacional por Arcane Wonders. El tema evoca las escuelas tradicionales de artes marciales japonesas: cada jugador controla un Maestro y cuatro Alumnos que se enfrentan en un dojo.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La particularidad de Onitama es que los movimientos no dependen de las piezas, sino de cartas de técnica. Cada partida utiliza solo 5 cartas elegidas al azar entre 16 disponibles, lo que hace que cada desafío sea diferente al anterior.
          </p>
        </div>
        
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">¿De dónde surgió la idea?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Muchos fanáticos lo llaman el "ajedrez moderno", pero Onitama toma un camino muy diferente. En el ajedrez, cada pieza tiene sus propios movimientos; en Onitama, todas las piezas pueden usar las mismas técnicas, representadas por animales como Tigre, Dragón, Mono, Grulla o Jabalí. La inspiración proviene de varias escuelas y formas de artes marciales orientales.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La mecánica más original es el intercambio continuo de cartas: cuando usas una técnica, se la pasas a tu oponente. Esto significa que debes pensar no solo en tu movimiento, sino también en lo que le estás entregando a tu rival.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">Datos curiosos</h3>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🥋 El nombre "Onitama"</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            No existe una explicación oficial universalmente aceptada sobre el significado del nombre. Muchos creen que evoca palabras japonesas relacionadas con los espíritus ("oni") y el alma ("tama"), contribuyendo a la atmósfera mística del juego, pero los autores nunca han confirmado una etimología precisa.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">♟️ Dos formas de ganar</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Puedes ganar al:
          </p>
          <ul className="text-sm font-bold text-slate-300 leading-relaxed mb-3 list-disc pl-5">
            <li>capturar al Maestro del oponente (Camino de la Piedra);</li>
            <li>mover a tu Maestro al templo enemigo (Camino del Arroyo).</li>
          </ul>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Esta doble condición crea situaciones tácticas muy diferentes a las del ajedrez.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🎲 Información perfecta</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            Como en el ajedrez y el Go, no hay suerte durante el juego. Tras la selección aleatoria inicial de cartas, todo depende exclusivamente de las decisiones de los jugadores.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">📏 Un campo de batalla diminuto</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-3 flex items-start gap-2">
            El tablero tiene solo 5x5 casillas. A pesar de su pequeño tamaño, el juego ofrece una sorprendente profundidad estratégica y partidas que a menudo duran solo de 15 a 20 minutos.
          </p>
          
          <h4 className="text-xs font-black text-white uppercase mt-4 mb-1 tracking-wider">🏆 Numerosos premios y nominaciones</h4>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-1 flex items-start gap-2">
            Desde su lanzamiento, Onitama ha sido nominado a varios premios dedicados a juegos abstractos y se ha convertido en uno de los títulos más queridos por los aficionados a los juegos estratégicos para dos jugadores.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-orange-400 uppercase mb-2 tracking-wider">¿Por qué se ha vuelto tan popular?</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Porque logra algo muy raro: ofrece la profundidad de un gran juego abstracto con reglas que se pueden explicar en menos de cinco minutos. Muchos lo utilizan como alternativa al ajedrez cuando desean una partida intensa pero corta.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            De hecho, entre los fans de los juegos abstractos modernos, Onitama a menudo se considera uno de los mejores títulos "de entrada" jamás creados: fácil de enseñar, elegante de ver y sorprendentemente profundo de jugar.
          </p>
        </div>
      </div>
    )
  },
  baduk: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">1. Le Origini e le Antiche Scacchiere</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Il Go (noto come Baduk in Corea e Weiqi in Cina) è considerato il più antico gioco da tavolo di strategia ancora praticato oggi nella sua forma originale. Si stima che abbia oltre 4.000 anni.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La leggenda narra che fu inventato dal mitico imperatore cinese Yao (2356–2255 a.C.) per insegnare la disciplina, la concentrazione e l'equilibrio al figlio Danzhu. Inizialmente, il tabellone e le pietre venivano utilizzati anche come strumento astronomico per mappare il cielo e calcolare i calendari solari.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">2. Un Pilastro della Cultura</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Nell'antica Cina, il Go faceva parte delle "Quattro Arti Nobili" (四艺, Sì Yì) che ogni studioso e gentiluomo doveva padroneggiare per considerarsi colto: la musica (il Guqin), il Go (Weiqi), la calligrafia (Shufa) e la pittura (Shuhua).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In Giappone, durante il periodo Edo, il gioco divenne un affare di stato. Lo shogunato Tokugawa istituì quattro scuole professionali di Go (Honinbo, Inoue, Yasui, Hayashi). I migliori giocatori ricevevano stipendi statali, un sistema che portò a un'esplosione dello sviluppo teorico del gioco.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">3. Eventi Leggendari</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">☢️ La "Partita della Bomba Atomica":</span> Il 6 agosto 1945, due professionisti stavano disputando una partita a Hiroshima quando esplose la bomba. L'edificio fu danneggiato, l'onda d'urto frantumò i vetri e sparpagliò le pietre. Dopo essersi ripresi, i giocatori riuscirono a riposizionare a memoria tutte le pietre sul tabellone (che all'epoca erano circa 100) e finirono di giocare. L'Atomic Bomb Game è leggendaria.
            </li>
            <li>
              <span className="text-white block mb-1">🌟 Il prodigio che non perdeva mai:</span> Honinbo Shusaku è considerato il più grande genio naturale del gioco. Tra il 1830 e il 1860 disputò una serie di partite ufficiali come Nero senza perdere mai. La sua apertura "Shusaku Fuseki" è ancora studiata oggi.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">4. La Sfida per l'IA</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white block mb-1">🧮 Più posizioni possibili che atomi nell'universo:</span>
            Una scacchiera ha 361 intersezioni. Il numero di configurazioni possibili è gigantesco e supera di gran lunga il numero stimato di atomi nell'universo osservabile, rendendo i classici calcoli "brute-force" impraticabili.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">🤖 La mossa che sconvolse il mondo ("Move 37"):</span> Nel 2016 l'IA AlphaGo affrontò il campione Lee Sedol. La "Mossa 37" fu considerata inizialmente un errore (una scelta umana probabile 1 su 10.000), ma si rivelò geniale, dimostrando che l'IA poteva trovare idee strategiche nuove.
            </li>
            <li>
              <span className="text-white block mb-1">😲 Anche l'uomo trovò una mossa "divina":</span> Nella quarta partita, Lee Sedol rispose con l'imprevedibile "Mossa 78". L'IA non l'aveva prevista e andò in crisi. Fu l'unica vittoria umana nel match.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">5. Metafora Strategica e Guerra</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            A differenza degli scacchi, che puntano alla distruzione del re, il Go si basa sul controllo del territorio. Molti storici e teorici militari asiatici hanno visto nel Go un modello più realistico della geopolitica: non si tratta di eliminare il nemico, ma di costruire influenza e sacrificare quando serve.
          </p>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">1. Origins and Ancient Boards</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Go (known as Baduk in Korea and Weiqi in China) is considered the oldest board game still continuously played in its authentic form today, with roots stretching back over 4,000 years.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Legend holds that the mythical Chinese Emperor Yao (2356–2255 BC) conceived it to instruct his impetuous son Danzhu in discipline, patience, and balance. In ancient times, the board and stones also served astronomical divination purposes to track celestial motions.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">2. A Pillar of Classical Culture</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            In ancient China, Weiqi was revered as one of the "Four Noble Arts" (四艺, Sì Yì) demanded of all scholars: the zither (Qin), strategy (Qi), calligraphy (Shu), and painting (Hua).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            In Edo-period Japan, Go became a matter of state prestige. The Tokugawa Shogunate funded four royal Go academies (Honinbo, Inoue, Yasui, Hayashi), providing professional stipends that sparked a golden age of profound strategic theory.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">3. Legendary Historic Events</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">☢️ The "Atomic Bomb Game":</span> On August 6, 1945, two masters were contesting the Honinbo title in Hiroshima when the atomic blast struck. The shockwave blew out windows and scattered stones across the room. After recovering, both players reconstructed all 100+ stones entirely from memory and played the game to completion.
            </li>
            <li>
              <span className="text-white block mb-1">🌟 The Undefeated Prodigy:</span> Honinbo Shusaku is celebrated as the purest natural genius of the game. Between 1830 and 1860, he played dozens of official castle games as Black without dropping a single match. His opening theory ("Shusaku Fuseki") remains canonical today.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">4. The AI Frontier and Divine Moves</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white block mb-1">🧮 More Configurations Than Atoms in the Universe:</span>
            With a 19x19 grid containing 361 intersections, the number of legal Go positions exceeds 10^170, dwarfing the estimated 10^80 atoms in the observable universe and rendering classic brute-force calculation impossible.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">🤖 Move 37 (AlphaGo vs. Lee Sedol, 2016):</span> AlphaGo's legendary Move 37 was initially derided by commentators as a novice blunder (estimated at 1 in 10,000 human probability), yet proved a masterstroke of alien intuition that forever transformed how humans evaluate influence.
            </li>
            <li>
              <span className="text-white block mb-1">😲 The "Divine Touch" (Move 78):</span> In Game 4, Lee Sedol struck back with an astounding wedge (Move 78), which AlphaGo's neural networks estimated had a 0.007% chance of being played, triggering an AI miscalculation and securing humanity's historic victory.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">5. Geopolitical Philosophy &amp; Strategy</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Unlike Western chess, which focuses on regicide and total destruction, Go centers on territorial co-existence, balance, and efficient resource allocation. Historians and military theorists often study Go as a superior simulation of geopolitical statecraft: you rarely annihilate your adversary, but cultivate sustainable influence and sacrifice tactically to gain globally.
          </p>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">1. Los Orígenes y los Tableros Antiguos</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            El Go (conocido como Baduk en Corea y Weiqi en China) está considerado el juego de estrategia de tablero más antiguo que se sigue jugando en su forma original, con más de 4.000 años de historia ininterrumpida.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Cuenta la leyenda que fue concebido por el legendario emperador chino Yao (2356–2255 a.C.) para inculcar disciplina, paciencia y equilibrio mental a su rebelde hijo Danzhu. En la antigüedad clásica, el tablero y las piedras también se utilizaban con fines astronómicos para trazar las constelaciones celestes.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">2. Un Pilar de la Cultura Clásica</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            En la antigua China, el Weiqi formaba parte de las "Cuatro Artes Nobles" (四艺, Sì Yì) que todo erudito y mandarín debía dominar: la cítara (Qin), el Go (Qi), la caligrafía (Shu) y la pintura (Hua).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            En el Japón del período Edo, el Go se elevó a asunto de Estado. El shogunato Tokugawa fundó cuatro academias profesionales de élite (Honinbo, Inoue, Yasui, Hayashi). Los maestros percibían estipendios imperiales, dando lugar a una época de oro en la teoría del juego.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">3. Acontecimientos Históricos Legendarios</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">☢️ La "Partida de la Bomba Atómica":</span> El 6 de agosto de 1945, dos grandes maestros disputaban el título de Honinbo en los suburbios de Hiroshima cuando estalló la bomba atómica. La onda expansiva reventó las ventanas y dispersó las piedras. Tras reponerse de la conmoción, ambos jugadores recolocaron de memoria todas las piedras del tablero (más de 100) y concluyeron la partida.
            </li>
            <li>
              <span className="text-white block mb-1">🌟 El Prodigio Invicto:</span> Honinbo Shusaku es recordado como el mayor genio natural de la historia del Go. Entre 1830 y 1860 disputó decenas de partidas oficiales en el castillo del Shogun jugando con negras sin conceder una sola derrota. Su apertura "Shusaku Fuseki" sigue siendo estudiada hoy día.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">4. El Desafío de la Inteligencia Artificial</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white block mb-1">🧮 Más Configuraciones que Átomos en el Cosmos:</span>
            Con un tablero de 19x19 y 361 intersecciones, el número de posiciones posibles supera 10^170, excediendo con creces los 10^80 átomos del universo observable y haciendo imposible el cálculo por fuerza bruta tradicional.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">🤖 La Jugada 37 (AlphaGo vs. Lee Sedol, 2016):</span> La célebre Jugada 37 de AlphaGo fue recibida con desconcierto (con una probabilidad humana estimada de 1 entre 10.000), pero resultó ser una genialidad de intuición computacional que transformó para siempre la comprensión humana del territorio y la influencia.
            </li>
            <li>
              <span className="text-white block mb-1">😲 El "Toque Divino" (Jugada 78):</span> En la cuarta partida del duelo, el campeón Lee Sedol respondió con la increíble e impredecible Jugada 78. La red neuronal de AlphaGo colapsó ante una respuesta que calculaba con un 0,007% de probabilidad, sellando la histórica victoria humana.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">5. Filosofía Estratégica y Geopolítica</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            A diferencia del ajedrez occidental, centrado en el regicidio y la aniquilación del rey adversario, el Go se fundamenta en el reparto del territorio, el equilibrio y la coexistencia. Numerosos analistas militares y estrategas políticos estudian el Go como el modelo más fidedigno de la geopolítica mundial: no se busca exterminar al oponente, sino construir influencia duradera y realizar sacrificios calculados para triunfar a escala global.
          </p>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">1. Les Origines et les Plateaux Antiques</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Le Go (nommé Baduk en Corée et Weiqi en Chine) est considéré comme le plus ancien jeu de stratégie sur plateau encore pratiqué sous sa forme originelle, avec plus de 4 000 ans d'histoire.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            La tradition raconte que le légendaire empereur Yao (2356–2255 av. J.-C.) l'inventa pour éduquer son fils Danzhu, réputé turbulent, afin de lui enseigner la maîtrise de soi et la vision stratégique. À l'origine, le goban et les pierres servaient également d'instruments astronomiques pour cartographier le ciel.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">2. Un Pilier de la Culture Impériale</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Dans la Chine impériale, le Weiqi figurait parmi les « Quatre Arts Nobiliaires » (四艺, Sì Yì) indispensables aux lettrés : la musique (Qin), le jeu de Go (Qi), la calligraphie (Shu) et la peinture (Hua).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Au Japon, sous le shogunat Tokugawa, le Go devint une affaire d'État prestigieuse. Quatre maisons professionnelles furent instituées (Honinbo, Inoue, Yasui, Hayashi), bénéficiant de rentes seigneuriales qui propulsèrent l'art du jeu à des sommets d'érudition théorique.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">3. Événements Historiques Légendaires</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">☢️ La « Partie de la Bombe Atomique » :</span> Le 6 août 1945, la finale du titre Honinbo se déroulait près d'Hiroshima lors de la déflagration nucléaire. Le souffle détruisit les vitres et éparpilla les pierres. Après avoir soigné leurs blessures, les deux maîtres replacèrent de mémoire la centaine de pierres et achevèrent le combat.
            </li>
            <li>
              <span className="text-white block mb-1">🌟 Le Prodige Invaincu :</span> Honinbo Shusaku reste gravé comme le plus pur génie du jeu. Entre 1830 et 1860, lors des parties officielles du château royal, il resta strictement invaincu lorsqu'il jouait avec les pierres noires.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">4. Le Défi de l'Intelligence Artificielle</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white block mb-1">🧮 Plus de Configurations que d'Atomes dans l'Univers :</span>
            Avec une grille de 19x19 totalisant 361 intersections, le nombre de positions légales dépasse 10^170, éclipsant largement les 10^80 atomes de l'univers observable et rendant impossible le calcul par force brute.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">🤖 Le Coup 37 (AlphaGo vs Lee Sedol, 2016) :</span> Le coup 37 d'AlphaGo parut d'abord être une bévue incompréhensible (évaluée à 1 chance sur 10 000 par un être humain), avant de se révéler un éclair de pur génie qui bouleversa notre compréhension de l'espace.
            </li>
            <li>
              <span className="text-white block mb-1">😲 La « Touche Divine » (Coup 78) :</span> Lors de la 4e manche, Lee Sedol surprit la machine avec l'imprévisible coup 78. Prise au dépourvu par un coup jugé à 0,007 % de probabilité, l'IA sombra dans la confusion, offrant une victoire historique à l'humanité.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">5. Philosophie Stratégique et Géopolitique</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Contrairement aux échecs axés sur le régicide et la destruction totale, le Go repose sur le partage du territoire, la coexistence et l'harmonie des formes. Nombre de stratèges militaires étudient le Go comme le modèle suprême de la géopolitique : il ne s'agit pas d'anéantir son rival, mais de construire une influence pérenne et de savoir consentir des sacrifices locaux pour triompher au plan mondial.
          </p>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">1. Ursprünge und Antike Bretter</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Go (in Korea Baduk und in China Weiqi genannt) gilt als das älteste durchgehend in seiner ursprünglichen Form gespielte Strategiespiel der Welt mit über 4.000 Jahren Geschichte.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Der Legende nach erfand es der chinesische Kaiser Yao (2356–2255 v. Chr.), um seinem temperamentvollen Sohn Danzhu Geduld, geistige Disziplin und strategisches Gleichgewicht beizubringen. Ursprünglich dienten Brett und Steine auch astronomischen Berechnungen.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">2. Eine Säule Klassischer Kultur</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            Im alten China gehörte Weiqi zu den „Vier Edlen Künsten“ (四艺, Sì Yì), die jeder Gelehrte beherrschen musste: Zitherspiel (Qin), Go (Qi), Kalligraphie (Shu) und Malerei (Hua).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Im Japan der Edo-Zeit wurde Go zur Chefsache des Staates. Das Tokugawa-Shogunat gründete vier Go-Akademien (Honinbo, Inoue, Yasui, Hayashi) und zahlte staatliche Gehälter, was zu einem beispiellosen Höhenflug der Spieltheorie führte.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">3. Legendäre Historische Ereignisse</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">☢️ Die „Atombomben-Partie“:</span> Am 6. August 1945 wurde nahe Hiroshima um den Honinbo-Titel gespielt, als die Atombombe detonierte. Die Druckwelle zerstörte die Fenster und verstreute die Steine. Nach der Erstversorgung rekonstruierten beide Meister alle über 100 Steine aus dem Gedächtnis und spielten die Partie zu Ende.
            </li>
            <li>
              <span className="text-white block mb-1">🌟 Das ungeschlagene Naturgenie:</span> Honinbo Shusaku gilt als größtes Wunderkind des Spiels. Zwischen 1830 und 1860 bestritt er Dutzende offizielle Burgpartien mit Schwarz, ohne eine einzige Niederlage zu erleiden. Seine Eröffnung „Shusaku Fuseki“ wird bis heute gelehrt.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">4. KI-Pionierleistung &amp; Göttliche Züge</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white block mb-1">🧮 Mehr Stellungen als Atome im Universum:</span>
            Auf dem 19x19-Gitter mit 361 Schnittpunkten übersteigt die Zahl der Positionen 10^170 – weit mehr als die geschätzten 10^80 Atome des beobachtbaren Universums, was klassische Brute-Force-Berechnungen unmöglich macht.
          </p>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">🤖 Zug 37 (AlphaGo vs. Lee Sedol, 2016):</span> AlphaGos legendärer Zug 37 wurde anfangs als Anfängerfehler abgetan (menschliche Wahrscheinlichkeit 1 zu 10.000), erwies sich jedoch als Geniestreich künstlicher Intuition, der das Verständnis von Territorium revolutionierte.
            </li>
            <li>
              <span className="text-white block mb-1">😲 Der „Göttliche Zug“ (Zug 78):</span> In Spiel 4 schlug Lee Sedol mit dem unberechenbaren Zug 78 zurück. Die künstlichen neuronalen Netze von AlphaGo, die diesen Zug mit 0,007 % gewichtet hatten, gerieten ins Straucheln und bescherten der Menschheit den historischen Sieg.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-zinc-400 uppercase mb-2 tracking-wider">5. Strategische Philosophie &amp; Geopolitik</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            Im Gegensatz zum westlichen Schach, das auf Königsmord und Vernichtung abzielt, basiert Go auf friedlicher Koexistenz, Gebietsaufteilung und dynamischem Gleichgewicht. Viele Militärtheoretiker sehen im Go das realistischste Modell moderner Geopolitik: Es geht nicht um die Auslöschung des Gegenübers, sondern um nachhaltigen Einfluss und kalkulierte lokale Opfer für den globalen Erfolg.
          </p>
        </div>
      </div>
    )
  },
  stratego: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">1. Le Origini: "L'Attaque" di Hermance Edan (1908)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Mademoiselle Hermance Edan:</span> Molti credono che Stratego sia un'invenzione olandese o americana della metà del Novecento, ma la sua diretta antesignana risale alla Francia del 1908. L'institutrice parigina Hermance Edan depositò il brevetto per un gioco chiamato <strong className="text-amber-300">L'Attaque</strong> (brevetto francese n. 398.783).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Le Caratteristiche Chiave:</span> <em>L'Attaque</em> presentava già tutti gli elementi cardine che conosciamo: la scacchiera quadrata con due ostacoli acquatici centrali, le pedine con rango militare celato all'avversario (&quot;fog of war&quot;), la spia letale contro il maresciallo e l'obiettivo supremo di catturare la bandiera. In Oriente esistevano paralleli come il <em>Luzhanqi</em> (Cina) e il <em>Gunjin Shogi</em> (Giappone, fine &apos;800).
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">2. Jacques Johan Mogendorff e il Successo Mondiale (Jumbo &amp; MB)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">La Nascita del Marchio Stratego:</span> Nel 1942, durante la Seconda Guerra Mondiale nei Paesi Bassi, l&apos;imprenditore Jacques Johan Mogendorff registrò il marchio e perfezionò le regole del gioco. Nel 1946 concesse la licenza alla storica casa olandese <strong className="text-amber-300">Hausemann &amp; Hötte</strong> (nota in tutto il mondo con il marchio <strong>Jumbo</strong>), che avviò la produzione seriale nel 1947.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Il Boom Americano Milton Bradley:</span> Nel 1961, la celebre multinazionale americana <strong className="text-amber-300">Milton Bradley (MB)</strong> acquisì i diritti per gli Stati Uniti, lanciando Stratego sul mercato globale con un successo travolgente che ha superato le decine di milioni di copie vendute.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">3. Curiosità, Numerazione dei Ranghi e Competizioni Ufficiali</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Il Paradosso della Numerazione:</span> Nella tradizione europea Jumbo, i pezzi seguono la gerarchia naturale: 10 per il Maresciallo (il più forte) decrescendo fino a 1 per la Spia. Nelle prime versioni americane MB, il sistema era invertito (1 era il Maresciallo e 9 l&apos;Esploratore, con la Spia contrassegnata da &quot;S&quot;). I moderni tornei internazionali adottano oggi lo standard continentale 10-1.
            </li>
            <li>
              <span className="text-white block mb-1">Campionati del Mondo (ISF):</span> Dal 1997, la <em>International Stratego Federation (ISF)</em> organizza annualmente i Campionati Mondiali Ufficiali di Stratego, attirando i più grandi maestri tattici internazionali.
            </li>
            <li>
              <span className="text-white block mb-1">L&apos;Arte del Bluff Psicologico:</span> I campioni di Stratego sanno che circondare la bandiera solo con bombe è prevedibile. I grandi maestri utilizzano &quot;bombe civetta&quot; per difendere pezzi sacrificabili, muovono la spia al seguito del generale per tender agguati, e avanzano con l&apos;esploratore fingendo sia un maresciallo per costringere il nemico a ritirarsi.
            </li>
            <li>
              <span className="text-white block mb-1">Una Sfida Epica per l&apos;Intelligenza Artificiale:</span> Diversamente da Scacchi o Go (giochi a informazione perfetta), Stratego è un gioco a <em>informazione imperfetta</em>, con un albero di probabilità bayesiane enorme legato alla nebbia di guerra, rendendolo uno dei banchi di prova più affascinanti per l&apos;AI moderna.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">1. Origins: Hermance Edan's "L'Attaque" (1908)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Mademoiselle Hermance Edan:</span> Many assume Stratego was born in post-war Netherlands or America, but its true ancestor was patented in France in 1908 by Parisian schoolteacher Hermance Edan under the name <strong className="text-amber-300">L'Attaque</strong> (French Patent No. 398,783).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Key Foundational Mechanics:</span> <em>L'Attaque</em> already boasted all hallmark elements: a 10x10 grid with two impassable central lakes, ranks hidden from the enemy (&quot;fog of war&quot;), the Spy able to eliminate the supreme Marshal, and the overarching goal of capturing the Flag. Similar concepts also existed in East Asia, notably Chinese <em>Luzhanqi</em> and Japanese <em>Gunjin Shogi</em>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">2. Jacques Johan Mogendorff &amp; Global Triumph (Jumbo &amp; MB)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Birth of the Stratego Trademark:</span> In 1942, amidst World War II in the Netherlands, businessman Jacques Johan Mogendorff trademarked Stratego and refined its rules. In 1946 he licensed it to Dutch publisher <strong className="text-amber-300">Hausemann &amp; Hötte</strong> (known worldwide as <strong>Jumbo</strong>), entering mass production in 1947.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Milton Bradley's US Boom:</span> In 1961, American titan <strong className="text-amber-300">Milton Bradley (MB)</strong> licensed US rights, propelling Stratego to global stardom with tens of millions of copies sold worldwide.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">3. Rank Numbering, Global Tournaments &amp; AI Frontier</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Rank Reversal Paradox:</span> In European Jumbo tradition, ranks follow natural military hierarchy: 10 for the Marshal down to 1 for the Spy. Early US Milton Bradley editions reversed this (1 was Marshal, 9 was Scout, Spy was marked "S"). Modern international tournaments standardized on the European 10-to-1 system.
            </li>
            <li>
              <span className="text-white block mb-1">World Championships (ISF):</span> Since 1997, the <em>International Stratego Federation (ISF)</em> has held annual World Championships, drawing the world's finest grandmasters.
            </li>
            <li>
              <span className="text-white block mb-1">Psychological Bluffing:</span> Elite players know encasing the flag solely with bombs is predictable. Masters plant decoy bomb clusters, shadow generals with spies to spring traps, and probe with scouts disguised as top commanders to force unwarranted retreats.
            </li>
            <li>
              <span className="text-white block mb-1">A Frontier for Artificial Intelligence:</span> Unlike Chess or Go (games of perfect information), Stratego is an <em>imperfect information game</em>. The massive Bayesian state tree caused by hidden pieces makes it one of the most intriguing benchmarks for state-of-the-art AI.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">1. Los Orígenes: "L'Attaque" de Hermance Edan (1908)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Mademoiselle Hermance Edan:</span> Muchos creen que Stratego nació en los Países Bajos o en Estados Unidos a mediados del siglo XX, pero su auténtica predecesora data de Francia en 1908. La profesora parisina Hermance Edan registró la patente de un juego llamado <strong className="text-amber-300">L'Attaque</strong> (patente francesa n.º 398.783).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Las Mecánicas Clave:</span> <em>L'Attaque</em> ya incorporaba todos los elementos cardinales: tablero de 10x10 con dos lagos centrales infranqueables, rangos militares ocultos al rival («niebla de guerra»), la espía letal contra el mariscal y el objetivo supremo de capturar la bandera. En Oriente existían juegos paralelos como el <em>Luzhanqi</em> en China y el <em>Gunjin Shogi</em> en Japón a finales del siglo XIX.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">2. Jacques Johan Mogendorff y el Éxito Global (Jumbo y Milton Bradley)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">El Nacimiento de la Marca Stratego:</span> En 1942, durante la Segunda Guerra Mundial en los Países Bajos, el empresario Jacques Johan Mogendorff registró la marca y perfeccionó el reglamento. En 1946 concedió la licencia a la histórica compañía holandesa <strong className="text-amber-300">Hausemann &amp; Hötte</strong> (mundialmente famosa como <strong>Jumbo</strong>), que inició la producción en masa en 1947.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">La Expansión de Milton Bradley:</span> En 1961, el gigante estadounidense <strong className="text-amber-300">Milton Bradley (MB)</strong> adquirió los derechos para Norteamérica, transformando Stratego en un fenómeno de masas con decenas de millones de unidades vendidas en todo el planeta.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">3. Curiosidades, Numeración de Rangos y Campeonatos Mundiales</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La Paradoja de la Numeración:</span> En la tradición europea de Jumbo, los rangos siguen la jerarquía natural: el 10 es el Mariscal (el más fuerte) descendiendo hasta el 1 para la Espía. En las primeras ediciones norteamericanas de Milton Bradley el orden estaba invertido (el 1 era el Mariscal y el 9 el Explorador, con la Espía designada con una "S"). Hoy la Federación Internacional utiliza el estándar europeo 10-1.
            </li>
            <li>
              <span className="text-white block mb-1">Campeonatos del Mundo (ISF):</span> Desde 1997, la <em>International Stratego Federation (ISF)</em> celebra anualmente los Campeonatos Mundiales Oficiales de Stratego, reuniendo a los más brillantes estrategas del mundo.
            </li>
            <li>
              <span className="text-white block mb-1">El Arte del Farol Psicológico:</span> Los maestros saben que rodear la bandera exclusivamente con bombas es predecible. Emplean bombas señuelo en esquinas opuestas para proteger piezas prescindibles, mueven la espía en la sombra del general para tender emboscadas y avanzan con exploradores simulando ser mariscales para forzar la retirada enemiga.
            </li>
            <li>
              <span className="text-white block mb-1">Un Desafío Titánico para la Inteligencia Artificial:</span> A diferencia del Ajedrez o el Go (juegos de información perfecta), Stratego es un juego de <em>información imperfecta</em>. Su gigantesco árbol de probabilidades bayesianas ligado a la niebla de guerra lo convierte en una de las pruebas de fuego más complejas y fascinantes para la IA moderna.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">1. Les Origines : "L'Attaque" d'Hermance Edan (1908)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Mademoiselle Hermance Edan :</span> Beaucoup pensent que Stratego est une invention néerlandaise ou américaine d'après-guerre, mais son ancêtre direct est français ! En 1908, l'institutrice parisienne Hermance Edan dépose le brevet d'un jeu nommé <strong className="text-amber-300">L'Attaque</strong> (brevet français n° 398.783).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Les Principes Fondateurs :</span> <em>L'Attaque</em> réunissait déjà tous les éléments clés : la grille 10x10 avec deux lacs infranchissables, le brouillard de guerre dissimulant les grades, l'Espion capable d'abattre le Maréchal et la capture du Drapeau comme but suprême. En Asie existaient des cousins comme le <em>Luzhanqi</em> chinois et le <em>Gunjin Shogi</em> japonais.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">2. Jacques Johan Mogendorff et le Succès Mondial (Jumbo &amp; MB)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Naissance de la Marque Stratego :</span> En 1942, durant l'occupation des Pays-Bas, Jacques Johan Mogendorff dépose la marque Stratego et affine ses règles. En 1946, il accorde la licence à l'éditeur hollandais <strong className="text-amber-300">Hausemann &amp; Hötte</strong> (célèbre sous le nom <strong>Jumbo</strong>), lançant la production industrielle dès 1947.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Le Triomphe avec Milton Bradley :</span> En 1961, le géant américain <strong className="text-amber-300">Milton Bradley (MB)</strong> acquiert les droits pour les États-Unis et propulse Stratego au rang de légende planétaire, avec plusieurs dizaines de millions d'exemplaires vendus.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">3. Numérotation des Rangs, Compétitions &amp; Défi pour l'IA</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Le Paradoxe de la Numérotation :</span> Dans la tradition européenne Jumbo, le 10 est le Maréchal (le plus puissant) descendant jusqu'au 1 pour l'Espion. Aux États-Unis, Milton Bradley avait inversé l'ordre (1 pour le Maréchal et 9 pour l'Éclaireur, "S" pour l'Espion). Aujourd'hui, les tournois internationaux ont adopté le standard européen 10-1.
            </li>
            <li>
              <span className="text-white block mb-1">Championnats du Monde (ISF) :</span> Depuis 1997, l'<em>International Stratego Federation (ISF)</em> organise chaque année les championnats du monde officiels, réunissant les plus grands maîtres tacticiens.
            </li>
            <li>
              <span className="text-white block mb-1">L'Art du Bluff Psychologique :</span> Les experts savent qu'entourer le drapeau uniquement de bombes est trop prévisible. Ils utilisent des bombes leurres, dissimulent l'espion dans le sillage du général et manœuvrent avec des éclaireurs feignant d'être le maréchal pour forcer l'adversaire à reculer.
            </li>
            <li>
              <span className="text-white block mb-1">Une Frontière Majeure pour l'IA :</span> Contrairement aux Échecs ou au Go (jeux à information parfaite), Stratego est un jeu à <em>information imparfaite</em>. Son immense arbre de probabilités bayésiennes en fait un défi d'apprentissage exceptionnel pour l'intelligence artificielle contemporaine.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">1. Die Ursprünge: "L'Attaque" von Hermance Edan (1908)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Mademoiselle Hermance Edan:</span> Viele vermuten, dass Stratego in den Niederlanden oder den USA entstand, doch sein direkter Vorläufer stammt aus Frankreich. 1908 ließ die Pariser Lehrerin Hermance Edan ihr Spiel <strong className="text-amber-300">L'Attaque</strong> patentieren (Französisches Patent Nr. 398.783).
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Wegweisende Mechaniken:</span> <em>L'Attaque</em> enthielt bereits alle Kernbestandteile: das 10x10-Raster mit zwei unpassierbaren Seen im Zentrum, verdeckte Ränge („Nebel des Krieges“), den Spion als Konter gegen den Feldmarschall und die feindliche Flagge als ultimatives Ziel. Ähnliche Spiele gab es in Asien mit dem chinesischen <em>Luzhanqi</em> und dem japanischen <em>Gunjin Shogi</em>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">2. Jacques Johan Mogendorff und der Welterfolg (Jumbo &amp; MB)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Die Geburt der Marke Stratego:</span> 1942, während des Zweiten Weltkriegs in den Niederlanden, sicherte sich Jacques Johan Mogendorff den Markennamen Stratego und verfeinerte das Regelwerk. 1946 lizenzierte er es an den niederländischen Traditionsverlag <strong className="text-amber-300">Hausemann &amp; Hötte</strong> (bekannt als <strong>Jumbo</strong>), der 1947 die Massenproduktion startete.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Milton Bradleys US-Boom:</span> 1961 erwarb der US-Gigant <strong className="text-amber-300">Milton Bradley (MB)</strong> die Rechte für Nordamerika und machte Stratego zu einem weltweiten Bestseller mit zig Millionen verkauften Exemplaren.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-amber-400 uppercase mb-2 tracking-wider">3. Ränge-Paradoxon, Weltmeisterschaften &amp; KI-Herausforderung</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Das Nummerierungs-Paradoxon:</span> In der europäischen Jumbo-Tradition ist 10 der Feldmarschall (der Stärkste) und 1 der Spion. In frühen US-Ausgaben von Milton Bradley war dies umgekehrt (1 war Marschall, 9 Aufklärer, Spion als "S"). Moderne internationale Meisterschaften spielen einheitlich nach dem europäischen 10-bis-1-System.
            </li>
            <li>
              <span className="text-white block mb-1">Weltmeisterschaften (ISF):</span> Seit 1997 veranstaltet die <em>International Stratego Federation (ISF)</em> jährliche Weltmeisterschaften für die weltbesten Taktiker.
            </li>
            <li>
              <span className="text-white block mb-1">Die Kunst des psychologischen Bluffs:</span> Spitzenprofis wissen, dass das Einmauern der Fahne nur mit Bomben vorhersehbar ist. Sie legen Köderbomben an falschen Positionen aus, führen den Spion im Windschatten des Generals und rücken mit Spähern vor, als wären es Marschälle.
            </li>
            <li>
              <span className="text-white block mb-1">Ein Meilenstein für Künstliche Intelligenz:</span> Anders als Schach oder Go ist Stratego ein Spiel mit <em>unvollständiger Information</em>. Wegen des enormen Bayes'schen Wahrscheinlichkeitsbaums durch verdeckte Ränge gilt Stratego als Königsdisziplin moderner KI-Forschung.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  quarto: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">1. L'Intuizione di Blaise Müller (1991)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Il Genio Matematico:</span> Quarto è stato inventato nel 1991 dal matematico svizzero <strong className="text-indigo-300">Blaise Müller</strong> e pubblicato dall'editore francese <strong>Gigamic</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">La Rivoluzione del "Pezzo Scelto dall'Avversario":</span> Nei tradizionali giochi di allineamento (come il Tris o Forza 4), ogni giocatore possiede i propri pezzi. In Quarto i 16 pezzi sono condivisi (<em>gioco imparziale</em>) e sei costretto a consegnare al rivale il pezzo che dovrà piazzare: ogni sconfitta nasce letteralmente dalle tue stesse mani!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">2. L'Ipercubo 4D sulla Scacchiera</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">4 Attributi Binari (2⁴ = 16):</span> I 16 pezzi incarnano fisicamente i vertici di un ipercubo quadridimensionale (tesseract), dove ogni dimensione rappresenta una proprietà binaria: Chiaro/Scuro, Alto/Basso, Tondo/Quadrato, Forato/Pieno.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Cecità Percettiva:</span> Il cervello umano fatica a monitorare simultaneamente 4 attributi ortogonali su 10 linee (4 righe, 4 colonne, 2 diagonali). Spesso ci si concentra sul colore o sull'altezza dimenticando che tre pezzi sulla diagonale sono tutti forati!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">3. Premi Internazionali e Soluzione Matematica</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Palmarès da Record:</span> Quarto è uno dei giochi astratti più premiati della storia moderna, vincitore del <em>Dé d'Or des Créateurs de Jeux</em> a Parigi (1985, prototipo), <em>Mensa Select Top 5 Best Games</em> (USA, 1993), <em>As d'Or</em> a Cannes e <em>Spiel des Jahres</em> (sezione speciale).
            </li>
            <li>
              <span className="text-white block mb-1">Risolto al Computer (1998):</span> Il matematico Luc Goossens ha dimostrato tramite analisi retrograda completa che, a gioco perfetto da parte di entrambi, una partita di Quarto termina sempre in <strong>pareggio</strong>.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">1. Blaise Müller's Masterpiece (1991)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Mathematical Elegance:</span> Quarto was invented in 1991 by Swiss mathematician <strong className="text-indigo-300">Blaise Müller</strong> and published worldwide by the French publisher <strong>Gigamic</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">The "Opponent Chooses Your Piece" Revolution:</span> In traditional alignment games (such as Tic-Tac-Toe or Connect Four), each player owns their own pieces. In Quarto, all 16 pieces are shared (an <em>impartial game</em>) and you are forced to hand your rival the exact piece they must place next—meaning every defeat is literally handed over by your own hands!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">2. A 4D Hypercube on the Board</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">4 Binary Attributes (2⁴ = 16):</span> The 16 pieces physically embody the vertices of a four-dimensional hypercube (tesseract), where each dimension represents a binary property: Light/Dark, Tall/Short, Round/Square, Hollow/Solid.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Perceptual Blindness:</span> The human brain struggles to simultaneously monitor 4 orthogonal attributes across 10 lines (4 rows, 4 columns, 2 diagonals). Players often focus on color or height while overlooking that three pieces on a diagonal are all hollow!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">3. International Awards &amp; Mathematical Solution</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Record-Breaking Trophy Cabinet:</span> Quarto is one of the most awarded abstract strategy games in modern history, winning the <em>Dé d'Or des Créateurs de Jeux</em> in Paris (1985 prototype), <em>Mensa Select Top 5 Best Games</em> (USA, 1993), <em>As d'Or</em> in Cannes, and the <em>Spiel des Jahres</em> special award.
            </li>
            <li>
              <span className="text-white block mb-1">Solved by Computer (1998):</span> Mathematician Luc Goossens proved through complete retrograde analysis that, with perfect play from both sides, a game of Quarto always ends in a <strong>draw</strong>.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">1. L'Intuition de Blaise Müller (1991)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Le Génie Mathématique :</span> Quarto a été inventé en 1991 par le mathématicien suisse <strong className="text-indigo-300">Blaise Müller</strong> et édité par la maison française <strong>Gigamic</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">La Révolution de la « Pièce Choisie par l'Adversaire » :</span> Dans les jeux d'alignement classiques (comme le Morpion ou Puissance 4), chaque joueur possède ses propres pions. Dans Quarto, les 16 pièces sont communes (<em>jeu impartial</em>) et vous devez donner à votre adversaire la pièce qu'il devra poser : chaque défaite naît littéralement de votre propre choix !
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">2. L'Hypercube 4D sur le Plateau</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">4 Attributs Binaires (2⁴ = 16) :</span> Les 16 pièces incarnent physiquement les sommets d'un hypercube à quatre dimensions (tesseract), où chaque dimension correspond à une propriété binaire : Clair/Foncé, Grand/Petit, Rond/Carré, Creux/Plein.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Cécité Perceptive :</span> Le cerveau humain peine à surveiller simultanément 4 attributs orthogonaux sur 10 lignes (4 rangées, 4 colonnes, 2 diagonales). On se concentre souvent sur la couleur ou la taille en oubliant que trois pièces sur la diagonale sont toutes creuses !
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">3. Prix Internationaux et Solution Mathématique</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Un Palmarès Record :</span> Quarto est l'un des jeux abstraits les plus primés de l'histoire moderne, lauréat du <em>Dé d'Or des Créateurs de Jeux</em> à Paris (1985), du <em>Mensa Select Top 5 Best Games</em> (États-Unis, 1993), de l'<em>As d'Or</em> à Cannes et distingué au <em>Spiel des Jahres</em>.
            </li>
            <li>
              <span className="text-white block mb-1">Résolu par Ordinateur (1998) :</span> Le mathématicien Luc Goossens a démontré par analyse rétrograde complète qu'en cas de jeu parfait des deux côtés, une partie de Quarto se solde toujours par un <strong>match nul</strong>.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">1. Der Geniestreich von Blaise Müller (1991)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">Mathematische Eleganz:</span> Quarto wurde 1991 vom Schweizer Mathematiker <strong className="text-indigo-300">Blaise Müller</strong> erfunden und vom französischen Verlag <strong>Gigamic</strong> veröffentlicht.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Die Revolution „Der Gegner wählt deine Figur“:</span> In klassischen Reihenspielen (wie Tic-Tac-Toe oder Vier Gewinnt) besitzt jeder Spieler eigene Steine. Bei Quarto gehören alle 16 Figuren beiden Spielern gemeinsam (<em>unparteiisches Spiel</em>), und man übergibt dem Gegner genau die Figur, die er setzen muss – jede Niederlage wird buchstäblich aus eigener Hand überreicht!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">2. Ein 4D-Hyperwürfel auf dem Spielbrett</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">4 Binäre Eigenschaften (2⁴ = 16):</span> Die 16 Figuren verkörpern physisch die Eckpunkte eines vierdimensionalen Hyperwürfels (Tesserakt), wobei jede Dimension für ein binäres Merkmal steht: Hell/Dunkel, Groß/Klein, Rund/Eckig, Hohl/Massiv.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Wahrnehmungsblindheit:</span> Das menschliche Gehirn tut sich schwer, 4 unabhängige Merkmale auf 10 Linien (4 Reihen, 4 Spalten, 2 Diagonalen) gleichzeitig zu überwachen. Oft achtet man auf Farbe oder Höhe und übersieht, dass drei Figuren auf der Diagonale alle hohl sind!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">3. Internationale Preise &amp; Mathematische Lösung</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Preisgekrönter Klassiker:</span> Quarto zählt zu den meistprämierten abstrakten Spielen der Moderne – ausgezeichnet u. a. mit dem <em>Dé d'Or</em> in Paris (1985), <em>Mensa Select Top 5</em> (USA, 1993), <em>As d'Or</em> in Cannes sowie auf der Auswahlliste zum <em>Spiel des Jahres</em>.
            </li>
            <li>
              <span className="text-white block mb-1">Vom Computer gelöst (1998):</span> Der Mathematiker Luc Goossens bewies durch vollständige retrograde Analyse, dass eine Partie Quarto bei perfektem Spiel beider Seiten immer <strong>unentschieden</strong> endet.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">1. La Intuición de Blaise Müller (1991)</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">El Genio Matemático:</span> Quarto fue inventado en 1991 por el matemático suizo <strong className="text-indigo-300">Blaise Müller</strong> y publicado por la editorial francesa <strong>Gigamic</strong>.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">La Revolución de la «Pieza Elegida por el Rival»:</span> En los juegos de alineación tradicionales (como el Tres en Raya o Conecta 4), cada jugador tiene sus propias fichas. En Quarto, las 16 piezas son compartidas (<em>juego imparcial</em>) y estás obligado a entregar a tu oponente la pieza que deberá colocar: ¡cada derrota nace literalmente de tus propias manos!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">2. El Hipercubo 4D en el Tablero</h3>
          <p className="text-sm font-bold text-slate-300 leading-relaxed mb-4">
            <span className="text-white">4 Atributos Binarios (2⁴ = 16):</span> Las 16 piezas encarnan físicamente los vértices de un hipercubo de cuatro dimensiones (teseracto), donde cada dimensión representa una propiedad binaria: Clara/Oscura, Alta/Baja, Cilíndrica/Cuadrada, Hueca/Sólida.
          </p>
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <span className="text-white">Ceguera Perceptiva:</span> Al cerebro humano le cuesta vigilar simultáneamente 4 atributos ortogonales en 10 líneas (4 filas, 4 columnas y 2 diagonales). ¡A menudo nos concentramos en el color o la altura olvidando que tres piezas en la diagonal son todas huecas!
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-indigo-400 uppercase mb-2 tracking-wider">3. Premios Internacionales y Solución Matemática</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Palmarés de Récord:</span> Quarto es uno de los juegos abstractos más premiados de la historia moderna, ganador del <em>Dé d'Or des Créateurs de Jeux</em> en París (1985), <em>Mensa Select Top 5 Best Games</em> (EE. UU., 1993), <em>As d'Or</em> en Cannes y mención especial en el <em>Spiel des Jahres</em>.
            </li>
            <li>
              <span className="text-white block mb-1">Resuelto por Ordenador (1998):</span> El matemático Luc Goossens demostró mediante análisis retrógrado completo que, con un juego perfecto por parte de ambos jugadores, una partida de Quarto termina siempre en <strong>empate</strong>.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  pylos: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-sky-300">Pylos</strong> nasce dall'intuizione di <strong className="text-white">David G. Royffe</strong>, un ingegnere inglese appassionato di geometria e matematica ricreativa, all'inizio degli anni '90. A differenza di molti autori di giochi da tavolo provenienti dal mondo ludico tradizionale, Royffe progettò Pylos partendo da un problema di <strong className="text-white">impilamento sferico (sphere packing)</strong> tridimensionale.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">La nascita e l'incontro con Gigamic</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">L'ispirazione matematica (1992-1993):</span>
              Royffe era affascinato dalla proprietà geometrica delle sfere impilate a base quadrata (i cosiddetti <strong className="text-sky-300">numeri piramidali quadrati: 1² + 2² + 3² + 4² = 30</strong>). La sua sfida iniziale non era creare un gioco di cattura, bensì un sistema chiuso in cui il numero esatto dei pezzi coincidesse con il volume della struttura finale, trasformando la semplice costruzione in una gara di "risparmio" e riciclo delle risorse.
            </li>
            <li>
              <span className="text-white block mb-1">Il debutto con Gigamic (1994):</span>
              All'epoca, l'editore francese <strong className="text-white">Gigamic</strong> aveva appena ottenuto un successo clamoroso con <em>Quarto!</em> (pubblicato nel 1991, ideato da Blaise Müller) ed era alla ricerca di un secondo titolo per inaugurare una vera e propria collana di giochi astratti in legno dal design minimale ed elegante. Royffe presentò il suo prototipo e Gigamic lo pubblicò nel 1994, consacrandolo immediatamente come uno dei pilastri del proprio catalogo.
            </li>
          </ul>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Curiosità e aneddoti</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Il mistero del doppio nome (Pylos vs. Pyraos):</span>
              Negli anni '90, per motivi di registrazione del marchio (<em>trademark</em>) in alcuni mercati anglosassoni, il gioco fu commercializzato con il nome <strong className="text-white">Pyraos</strong> (un evidente richiamo a <em>Pyramid</em> e al caos/ordine). Nel resto d'Europa e nelle edizioni successive si impose definitivamente <strong className="text-white">Pylos</strong>, scelto per la sua sonorità greca antica che evocava monumenti e architetture classiche, pur non avendo alcun legame storico con la città greca di Pilo.
            </li>
            <li>
              <span className="text-white block mb-1">L'arte del "togliere" invece che "aggiungere":</span>
              Nei primi prototipi di Royffe, il gioco risultava troppo corto e prevedibile: chi riusciva a fare anche un solo quadrato di vantaggio vinceva quasi sempre. L'introduzione della <strong className="text-sky-300">regola di elevazione</strong> (spostare una sfera già sul tabellone a un livello superiore senza pescare dalla riserva) fu la svolta progettuale che rese Pylos profondamente tattico, creando il paradosso per cui per avanzare verso l'alto bisogna prima svuotare la base.
            </li>
            <li>
              <span className="text-white block mb-1">Un oggetto d'arredo:</span>
              Come <em>Quarto!</em> e <em>Quoridor</em>, Pylos fu pensato da Gigamic non solo come gioco, ma come scultura da salotto. Le edizioni classiche in legno di faggio massello, con sfere tornite e levigate in due tonalità naturali (legno chiaro e legno tinto noce/ebano), gli valsero numerosi riconoscimenti internazionali, tra cui il prestigioso <strong className="text-amber-300">Mensa Select</strong> negli Stati Uniti (1994) e il <strong className="text-amber-300">Parent's Choice Gold Award</strong>.
            </li>
            <li>
              <span className="text-white block mb-1">La variante "Mini" e "Travel":</span>
              Dato il successo nei caffè e nei club scacchistici europei, Gigamic realizzò anche delle versioni ridotte e da viaggio. Tuttavia, i giocatori puristi hanno sempre preferito la versione standard grande: il peso delle sfere in legno massello e il rumore sordo che producono quando si incastrano negli incavi dei livelli superiori sono considerati parte integrante dell'esperienza sensoriale del gioco.
            </li>
            <li>
              <span className="text-white block mb-1">Parentela con altri astratti piramidali:</span>
              Pylos ha ispirato diversi discendenti spirituali nel mondo degli astratti 3D, tra cui <em>Kulami</em> (basato su biglie e tessere modulari) e <em>Pueblo</em>, pur rimanendo l'unico a mantenere una simmetria perfetta tra numero di pezzi, livelli e regola di riciclo.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-sky-300">Pylos</strong> was born from the intuition of <strong className="text-white">David G. Royffe</strong>, an English engineer passionate about geometry and recreational mathematics, in the early 1990s. Unlike many board game designers from traditional tabletop circles, Royffe designed Pylos starting from a 3D <strong className="text-white">sphere-packing</strong> problem.
          </p>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Birth &amp; Meeting Gigamic</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Mathematical Inspiration (1992–1993):</span>
              Royffe was fascinated by the geometric property of square-based stacked spheres (the <strong className="text-sky-300">square pyramidal numbers: 1² + 2² + 3² + 4² = 30</strong>). His initial challenge was not creating a capture game, but a closed system where the exact piece count matched the final pyramid's volume, turning construction into a contest of resource saving and recycling.
            </li>
            <li>
              <span className="text-white block mb-1">Debut with Gigamic (1994):</span>
              French publisher <strong className="text-white">Gigamic</strong> had just achieved massive success with <em>Quarto!</em> (1991, by Blaise Müller) and was seeking a second title to launch a minimalist wooden abstract series. Royffe presented his prototype and Gigamic released it in 1994, turning it into a cornerstone of their catalog.
            </li>
          </ul>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Trivia &amp; Anecdotes</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">The Dual Name Mystery (Pylos vs. Pyraos):</span>
              Due to trademark conflicts in certain English-speaking markets during the 1990s, it was sold as <strong className="text-white">Pyraos</strong> (blending Pyramid and chaos/order). Across Europe and later editions, <strong className="text-white">Pylos</strong> prevailed for its ancient Greek ring evoking classical monuments, despite having no historical link to the Greek town of Pylos.
            </li>
            <li>
              <span className="text-white block mb-1">The Art of Removing Instead of Adding:</span>
              Early prototypes were too short and predictable. Adding the <strong className="text-sky-300">elevation rule</strong> (moving an existing board sphere upward without spending from the reserve) made Pylos deeply tactical, creating the paradox that to climb higher you must first empty the base.
            </li>
            <li>
              <span className="text-white block mb-1">A Sculptural Living-Room Piece:</span>
              Crafted in solid beech wood with light and walnut/ebony spheres, Pylos won numerous awards including <strong className="text-amber-300">Mensa Select</strong> (1994) and the <strong className="text-amber-300">Parent's Choice Gold Award</strong>.
            </li>
            <li>
              <span className="text-white block mb-1">Mini &amp; Travel Editions:</span>
              Gigamic also released compact versions for cafés and clubs, though purists favor the full-size wooden edition for the tactile weight and satisfying dull thud as spheres lock into upper sockets.
            </li>
            <li>
              <span className="text-white block mb-1">Pyramidal Kinship:</span>
              Pylos inspired later 3D abstracts like <em>Kulami</em> and <em>Pueblo</em> while remaining unique in its perfect symmetry between piece count, pyramid layers, and recycling rules.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-sky-300">Pylos</strong> est né de l'intuition de <strong className="text-white">David G. Royffe</strong>, ingénieur anglais passionné de géométrie et de mathématiques récréatives, au début des années 1990, à partir d'un problème d'<strong className="text-white">empilement de sphères</strong> en 3D.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Naissance et rencontre avec Gigamic</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">L'inspiration mathématique (1992-1993) :</span>
              Fasciné par les <strong className="text-sky-300">nombres pyramidaux carrés (1² + 2² + 3² + 4² = 30)</strong>, Royffe imagina un système fermé où le nombre exact de billes correspond au volume final de la pyramide, transformant la construction en course d'économie.
            </li>
            <li>
              <span className="text-white block mb-1">Débuts chez Gigamic (1994) :</span>
              Après le triomphe de <em>Quarto!</em> (1991), l'éditeur français <strong className="text-white">Gigamic</strong> publia Pylos en 1994 pour inaugurer sa célèbre collection de jeux abstraits en bois.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Anecdotes et curiosités</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Pylos vs. Pyraos :</span>
              Commercialisé sous le nom <em>Pyraos</em> dans certains pays anglophones pour des questions de marque déposée, le nom <em>Pylos</em> s'imposa en Europe pour sa sonorité grecque antique.
            </li>
            <li>
              <span className="text-white block mb-1">L'art de déplacer plutôt qu'ajouter :</span>
              L'ajout de la règle d'élévation (monter une bille déjà posée sans puiser dans sa réserve) apporta toute sa profondeur tactique au jeu.
            </li>
            <li>
              <span className="text-white block mb-1">Un objet d'art primé :</span>
              Réalisé en bois de hêtre massif, il reçut le <strong className="text-amber-300">Mensa Select</strong> (1994) et le <strong className="text-amber-300">Parent's Choice Gold Award</strong>. Les puristes chérissent le poids et le bruit sourd des grandes billes en bois, source d'inspiration pour des jeux comme <em>Kulami</em> et <em>Pueblo</em>.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-sky-300">Pylos</strong> entstand Anfang der 1990er-Jahre aus der Idee des englischen Ingenieurs und Geometrie-Liebhabers <strong className="text-white">David G. Royffe</strong> rund um das dreidimensionale <strong className="text-white">Kugelpackungsproblem</strong>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Entstehung &amp; Gigamic</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Mathematische Inspiration (1992–1993):</span>
              Begeistert von den <strong className="text-sky-300">quadratischen Pyramidalzahlen (1² + 2² + 3² + 4² = 30)</strong> schuf Royffe ein geschlossenes System des Sparens und Zurückholens von Kugeln.
            </li>
            <li>
              <span className="text-white block mb-1">Veröffentlichung durch Gigamic (1994):</span>
              Nach dem Erfolg von <em>Quarto!</em> (1991) veröffentlichte <strong className="text-white">Gigamic</strong> Pylos 1994 als zweiten Eckpfeiler seiner minimalistischen Holzspielreihe.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Kuriositäten</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Pylos vs. Pyraos:</span>
              In einigen englischsprachigen Märkten aus Markenrechtsgründen als <em>Pyraos</em> verkauft, setzte sich in Europa der klangvolle Name <em>Pylos</em> durch.
            </li>
            <li>
              <span className="text-white block mb-1">Design-Klassiker:</span>
              Die Aufstiegsregel (Versetzen eigener Kugeln nach oben) machte das Spiel tief taktisch. Aus massivem Buchenholz gefertigt, gewann es 1994 den <strong className="text-amber-300">Mensa Select</strong> und inspirierte spätere 3D-Spiele wie <em>Kulami</em> und <em>Pueblo</em>.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-sky-300">Pylos</strong> nació a principios de los años 90 de la intuición de <strong className="text-white">David G. Royffe</strong>, un ingeniero inglés apasionado por la geometría y el <strong className="text-white">empaquetamiento tridimensional de esferas</strong>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">El nacimiento y Gigamic</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Inspiración matemática (1992-1993):</span>
              Fascinado por los <strong className="text-sky-300">números piramidales cuadrados (1² + 2² + 3² + 4² = 30)</strong>, Royffe diseñó un sistema cerrado donde el número de esferas coincide exactamente con el volumen de la pirámide.
            </li>
            <li>
              <span className="text-white block mb-1">Estreno con Gigamic (1994):</span>
              Tras el éxito de <em>Quarto!</em> (1991), la editorial francesa <strong className="text-white">Gigamic</strong> publicó Pylos en 1994 como pilar de su elegante colección de juegos abstractos en madera.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-sky-400 uppercase mb-3 tracking-wider">Curiosidades</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Pylos vs. Pyraos:</span>
              Comercializado como <em>Pyraos</em> en algunos mercados anglosajones por motivos de registro de marca, en Europa triunfó como <em>Pylos</em> por su sonoridad griega clásica.
            </li>
            <li>
              <span className="text-white block mb-1">Escultura de madera y legado:</span>
              La regla de elevación transformó la táctica del juego. Premiado con el <strong className="text-amber-300">Mensa Select (1994)</strong> y el <strong className="text-amber-300">Parent's Choice Gold Award</strong>, sus grandes esferas de haya maciza inspiraron títulos posteriores como <em>Kulami</em> y <em>Pueblo</em>.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  thera: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">Thera Towers</strong> rende omaggio all'antica isola vulcanica di <strong className="text-white">Thera</strong> (l'odierna Santorini) e a uno dei capolavori assoluti dell'astratto moderno tridimensionale, nato dalla mente del matematico canadese <strong className="text-white">Gordon Hamilton</strong>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Dall'Egeo alla Scacchiera 3D</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Trent'anni di raffinamento (1985–2016):</span>
              Ideato nel 1985 come puro gioco astratto da tavolo, pubblicato in legno nel 2004 e poi consacrato a livello mondiale nel 2016 da <strong className="text-white">Roxley Games</strong>, il sistema <strong className="text-cyan-300">Muovi + Costruisci</strong> su griglia 5×5 è diventato un pilastro della strategia contemporanea.
            </li>
            <li>
              <span className="text-white block mb-1">L'architettura cicladica:</span>
              Le torri bianche sormontate da <strong className="text-blue-300">cupole blu</strong> richiamano i villaggi bianchi aggrappati alla caldera di Thera e gli affreschi dell'antica città minoica di <strong className="text-white">Akrotiri</strong>, risalente al XVII secolo a.C.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Curiosità &amp; Strategia</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Regole in 30 secondi, profondità infinita:</span>
              Due costruttori per lato, una sola mossa ortogonale o diagonale e una costruzione adiacente: nessuna cattura, nessun dado, solo pura geometria verticale.
            </li>
            <li>
              <span className="text-white block mb-1">La doppia minaccia e la cupola difensiva:</span>
              Un singolo livello 3 può essere sigillato con una cupola blu; per forzare la vittoria occorre creare due minacce simultanee di salita dal livello 2 al livello 3 oppure soffocare l'avversario fino a lasciarlo senza mosse legali.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">Thera Towers</strong> pays tribute to the ancient volcanic island of <strong className="text-white">Thera</strong> (modern Santorini) and to one of the modern masterpieces of 3D abstract strategy, originally created by Canadian mathematician <strong className="text-white">Gordon Hamilton</strong>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">From the Aegean to the 3D Grid</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Thirty Years of Refinement (1985–2016):</span>
              First conceived in 1985 as a pure abstract game, released in wood in 2004, and popularized worldwide in 2016 by <strong className="text-white">Roxley Games</strong>, the <strong className="text-cyan-300">Move + Build</strong> loop on a 5×5 grid is widely hailed for its elegance.
            </li>
            <li>
              <span className="text-white block mb-1">Cycladic Inspiration:</span>
              White marble towers crowned with <strong className="text-blue-300">cobalt blue domes</strong> evoke the cliffside architecture of Thera and the Bronze Age Minoan settlement of <strong className="text-white">Akrotiri</strong>.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Trivia &amp; Strategy</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">30 Seconds to Learn, a Lifetime to Master:</span>
              Two builders per side, zero luck, zero captures—every square you raise can become your rival's staircase if you misjudge the timing.
            </li>
            <li>
              <span className="text-white block mb-1">Double Threats &amp; Domes:</span>
              A single Level-3 tower is easy to cap with a blue dome; victory usually comes from creating two simultaneous Level-3 threats or trapping both enemy builders.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">Thera Towers</strong> rend hommage à l'ancienne île volcanique de <strong className="text-white">Théra</strong> (Santorin) et au chef-d'œuvre moderne de stratégie abstraite 3D imaginé par le mathématicien canadien <strong className="text-white">Gordon Hamilton</strong>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">De la Mer Égée au Plateau 3D</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Trente ans de maturation (1985–2016) :</span>
              Conçu en 1985, édité en bois en 2004 puis popularisé dans le monde entier en 2016 par <strong className="text-white">Roxley Games</strong>, le cycle <strong className="text-cyan-300">Déplacer + Construire</strong> sur 5×5 brille par sa pureté tactique.
            </li>
            <li>
              <span className="text-white block mb-1">Architecture cycladique :</span>
              Les tours blanches coiffées de <strong className="text-blue-300">dômes bleus</strong> rappellent les falaises de Théra et l'antique cité d'<strong className="text-white">Akrotiri</strong>.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Anecdotes &amp; Stratégie</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Pure géométrie verticale :</span>
              Aucun hasard ni capture : chaque niveau bâti peut servir de tremplin à l'adversaire si vous ne contrôlez pas les hauteurs.
            </li>
            <li>
              <span className="text-white block mb-1">Double menace et dôme défensif :</span>
              Un seul niveau 3 peut être bloqué par un dôme ; la clé consiste à forcer deux menaces simultanées ou à enfermer les bâtisseurs adverses.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">Thera Towers</strong> ist eine Hommage an die antike Vulkaninsel <strong className="text-white">Thera</strong> (Santorini) und an das moderne 3D-Strategiemeisterwerk des kanadischen Mathematikers <strong className="text-white">Gordon Hamilton</strong>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Von der Ägäis aufs 3D-Brett</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Dreißig Jahre Verfeinerung (1985–2016):</span>
              1985 entworfen, 2004 in Holz erschienen und 2016 durch <strong className="text-white">Roxley Games</strong> weltberühmt geworden, gilt das Prinzip <strong className="text-cyan-300">Ziehen + Bauen</strong> auf 5×5 als Inbegriff eleganter Tiefe.
            </li>
            <li>
              <span className="text-white block mb-1">Kykladen-Architektur:</span>
              Weiße Türme mit <strong className="text-blue-300">blauen Kuppeln</strong> erinnern an die Kraterdörfer von Thera und die minoische Stadt <strong className="text-white">Akrotiri</strong>.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Kuriositäten &amp; Taktik</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">In 30 Sekunden gelernt:</span>
              Zwei Baumeister pro Spieler, kein Glück, kein Schlagen – allein vertikale Geometrie und Timing entscheiden.
            </li>
            <li>
              <span className="text-white block mb-1">Doppeldrohung &amp; Kuppel-Blockade:</span>
              Ein einzelner Level-3-Turm lässt sich mit einer blauen Kuppel versiegeln; der Sieg gelingt meist über zwei gleichzeitige Aufstiegsdrohungen oder das Einschließen des Gegners.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-cyan-300">Thera Towers</strong> rinde homenaje a la antigua isla volcánica de <strong className="text-white">Thera</strong> (la actual Santorini) y a una de las obras maestras modernas de la estrategia abstracta 3D creada por el matemático canadiense <strong className="text-white">Gordon Hamilton</strong>.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Del Egeo al Tablero 3D</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Treinta años de evolución (1985–2016):</span>
              Concebido en 1985, publicado en madera en 2004 y consagrado mundialmente en 2016 por <strong className="text-white">Roxley Games</strong>, el ciclo <strong className="text-cyan-300">Mover + Construir</strong> en 5×5 destaca por su pureza estratégica.
            </li>
            <li>
              <span className="text-white block mb-1">Arquitectura cicládica:</span>
              Las torres blancas coronadas por <strong className="text-blue-300">cúpulas azules</strong> evocan los acantilados de Thera y la antigua ciudad minoica de <strong className="text-white">Akrotiri</strong>.
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-cyan-400 uppercase mb-3 tracking-wider">Curiosidades y Estrategia</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Reglas en 30 segundos:</span>
              Dos constructores por bando, sin azar ni capturas: cada bloque que levantas puede ser usado por tu rival si no controlas la altura.
            </li>
            <li>
              <span className="text-white block mb-1">Doble amenaza y cúpula defensiva:</span>
              Un único nivel 3 puede sellarse con una cúpula azul; la victoria suele llegar creando dos amenazas simultáneas o dejando sin movimientos al rival.
            </li>
          </ul>
        </div>
      </div>
    )
  },
  encircle: {
    it: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-lime-300">Encircle — Hex Army Strategy</strong> è un gioco astratto esagonale senza tabellone fisso, ispirato alla scuola moderna di strategia tattica di <strong className="text-white">John Yianni</strong> (2001): il campo di battaglia nasce e si trasforma a ogni mossa dalle tessere esagonali delle due armate.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-lime-400 uppercase mb-3 tracking-wider">Dottrina Tattica &amp; Unità Speciali</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">La Regola dello Schieramento Unico:</span>
              Tutte le unità devono restare collegate in un'unica formazione continua. Nessuna mossa può spezzare il fronte in due tronconi separati: questa sola regola genera immobilizzazioni (<em>pinning</em>) e trappole profonde.
            </li>
            <li>
              <span className="text-white block mb-1">Le 3 Unità di Espansione:</span>
              Oltre a Quartier Generale, Ricognitori, Artiglieria, Commando e Carri Armati, <strong className="text-lime-300">Encircle</strong> include <strong className="text-white">Drone</strong> (copia l'unità adiacente), <strong className="text-white">Elicottero</strong> (sorvola 2 tessere e sbarca oltre le linee) e <strong className="text-white">Gru di Recupero</strong> (solleva e riposiziona unità adiacenti).
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-lime-400 uppercase mb-3 tracking-wider">Consigli da Generale</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Blocca i Ricognitori avversari:</span>
              I Ricognitori controllano l'intero perimetro; fissarli con un tuo Ricognitore o un Carro Armato toglie ossigeno all'attacco nemico.
            </li>
            <li>
              <span className="text-white block mb-1">Usa la Gru in difesa del QG:</span>
              Una Gru accanto al tuo Quartier Generale può evacuarlo di emergenza o spostare l'unità nemica che sta per chiudere l'accerchiamento.
            </li>
          </ul>
        </div>
      </div>
    ),
    en: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-lime-300">Encircle — Hex Army Strategy</strong> is a boardless hexagonal tactics game inspired by the modern abstract design of <strong className="text-white">John Yianni</strong> (2001): the battlefield itself is dynamically shaped by the interlocking hex tiles of both armies.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-lime-400 uppercase mb-3 tracking-wider">Tactical Doctrine &amp; Expansion Units</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">The Single Formation Rule:</span>
              Every unit on the battlefield must remain linked in one unbroken group. No move may split the formation in two—this single constraint creates deep pinning tactics and tempo battles.
            </li>
            <li>
              <span className="text-white block mb-1">All 3 Special Units Included:</span>
              Alongside HQ, Recon Scouts, Artillery, Commandos, and Armored Tanks, <strong className="text-lime-300">Encircle</strong> features the <strong className="text-white">Drone</strong> (copies adjacent unit abilities), <strong className="text-white">Helicopter</strong> (flies 2 hexes over the formation and lands), and <strong className="text-white">Recovery Crane</strong> (lifts and relocates adjacent units).
            </li>
          </ul>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-lime-400 uppercase mb-3 tracking-wider">General's Tips</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Pin enemy Recon Scouts early:</span>
              Recon units dominate the outer perimeter—pinning them down denies your rival flexibility and frees your Artillery and Tanks to close the ring.
            </li>
            <li>
              <span className="text-white block mb-1">Guard your HQ with the Crane:</span>
              Positioning your Recovery Crane next to your HQ lets you extract your HQ from danger or throw away an incoming siege unit.
            </li>
          </ul>
        </div>
      </div>
    ),
    fr: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-lime-300">Encircle — Hex Army Strategy</strong> est un jeu abstrait hexagonal sans plateau fixe, inspiré par la stratégie moderne de <strong className="text-white">John Yianni</strong> (2001) : le champ de bataille se construit tuile après tuile autour des deux armées.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-lime-400 uppercase mb-3 tracking-wider">Doctrine &amp; Extensions</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Formation unique :</span>
              Toutes les unités doivent rester connectées en un seul bloc. Aucun déplacement ne peut scinder le front en deux groupes séparés.
            </li>
            <li>
              <span className="text-white block mb-1">3 unités d'extension incluses :</span>
              En plus du QG, des Éclaireurs, de l'Artillerie, des Commandos et des Chars, jouez avec le <strong className="text-white">Drone</strong>, l'<strong className="text-white">Hélicoptère</strong> et la <strong className="text-white">Grue de Récupération</strong>.
            </li>
          </ul>
        </div>
      </div>
    ),
    de: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-lime-300">Encircle — Hex Army Strategy</strong> ist ein brettloses Hex-Strategiespiel, inspiriert von <strong className="text-white">John Yianni</strong> (2001): Die sechseckigen Einheiten selbst formen ein dynamisches Schlachtfeld.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-lime-400 uppercase mb-3 tracking-wider">Taktik &amp; Erweiterungen</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Zusammenhängende Formation:</span>
              Kein Zug darf die Formation in zwei getrennte Gruppen teilen – genau diese Regel erzeugt tiefgreifende Fesselungs- und Umzingelungstaktiken.
            </li>
            <li>
              <span className="text-white block mb-1">Alle 3 Spezialeinheiten inklusive:</span>
              Neben HQ, Aufklärer, Artillerie, Kommando und Panzer stehen <strong className="text-white">Drohne</strong>, <strong className="text-white">Helikopter</strong> und <strong className="text-white">Bergekran</strong> bereit.
            </li>
          </ul>
        </div>
      </div>
    ),
    es: (
      <div className="space-y-6">
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <p className="text-sm font-bold text-slate-300 leading-relaxed">
            <strong className="text-lime-300">Encircle — Hex Army Strategy</strong> es un juego táctico hexagonal sin tablero fijo, inspirado en el diseño de <strong className="text-white">John Yianni</strong> (2001): el frente de batalla crece con cada ficha hexagonal desplegada.
          </p>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-2xl border border-white/5">
          <h3 className="text-sm font-black text-lime-400 uppercase mb-3 tracking-wider">Doctrina y Expansiones</h3>
          <ul className="list-disc pl-5 text-sm font-bold text-slate-300 leading-relaxed space-y-4">
            <li>
              <span className="text-white block mb-1">Formación única:</span>
              Todas las unidades deben permanecer conectadas en un solo bloque; ningún movimiento puede dividir el ejército en dos grupos separados.
            </li>
            <li>
              <span className="text-white block mb-1">Las 3 unidades de expansión:</span>
              Además del Cuartel General, Exploradores, Artillería, Comandos y Tanques, incluye <strong className="text-white">Dron</strong>, <strong className="text-white">Helicóptero</strong> y <strong className="text-white">Grúa de Rescate</strong>.
            </li>
          </ul>
        </div>
      </div>
    )
  }
};
