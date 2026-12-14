import React from "react";
import { Composition } from "remotion";
import { Melaza } from "./videos/melaza/Melaza";
import { TOTAL, FPS } from "./videos/melaza/story";
import { Emu } from "./videos/emu/Emu";
import { Perfil } from "./videos/perfil/Perfil";
import { Banner } from "./videos/perfil/Banner";
import { TOTAL as TOTAL_EMU } from "./videos/emu/story";
import { Hielo, TOTAL as TOTAL_HIELO } from "./videos/hielo/Hielo";
import { Voz, TOTAL as TOTAL_VOZ } from "./videos/voz/Voz";
import { Bostezo, TOTAL as TOTAL_BOSTEZO } from "./videos/bostezo/Bostezo";
import { Pan, TOTAL as TOTAL_PAN } from "./videos/pan/Pan";
import { Cerveza, TOTAL as TOTAL_CERVEZA } from "./videos/cerveza/Cerveza";
import { Palomares, TOTAL as TOTAL_PALOMARES } from "./videos/palomares/Palomares";
import { Acertijo3D, TOTAL as TOTAL_ACERTIJO } from "./videos/acertijo/Acertijo3D";
import { CartoonPrueba, TOTAL as TOTAL_CARTOON } from "./videos/cartoon/CartoonPrueba";
import { BrainPlastilina, BrainAnime, BrainPixel, BrainFlat, Brain3D, BrainInk, TOTAL_ESTILO } from "./videos/cartoon/Estilos";
import { EiffelInk, EIFFEL_TOTAL } from "./videos/tanda4/Eiffel";
import { WombatClay, WOMBAT_TOTAL } from "./videos/tanda4/Wombat";
import { CleopatraFlat, CLEO_TOTAL } from "./videos/tanda4/Cleopatra";
import { VenusPixel, VENUS_TOTAL } from "./videos/tanda4/Venus";
import { JulianeCartoon, JULIANE_TOTAL } from "./videos/tanda4/Juliane";
import { PreciosExplainer, PRECIOS_TOTAL } from "./videos/tanda6/Precios";
import { Gallina, GALLINA_TOTAL } from "./videos/glow/Gallina";
import { Canas, CANAS_TOTAL } from "./videos/glow/Canas";
import { Huellas, HUELLAS_TOTAL } from "./videos/glow/Huellas";
import { Entrevista, ENTREVISTA_TOTAL } from "./videos/pruebas/Entrevista";
import { Diagrama, RAYO_TOTAL } from "./videos/pruebas/Diagrama";
import { Munecos, JUICIO_TOTAL } from "./videos/pruebas/Munecos";
import { FeoPrueba, FEO_PRUEBA_TOTAL } from "./videos/munecos/Feo";
import { Feo, FEO_TOTAL } from "./videos/glow/Feo";
import { Autolavado, AUTOLAVADO_TOTAL } from "./videos/glow/Autolavado";
import { Metro, METRO_TOTAL } from "./videos/terror/Metro";
import { PuertaExplainer, PUERTA_TOTAL } from "./videos/tanda6/Puerta";
import { AutoShort } from "./videos/tanda6/auto";
import { Avatar } from "./videos/tanda6/Avatar";
import { AUTOS } from "./videos/tanda6/auto/index";
import { Whisky } from "./videos/historia3d/whisky/Whisky";
import { TOTAL as TOTAL_WHISKY } from "./videos/historia3d/whisky/story";
import { Baile } from "./videos/historia3d/baile/Baile";
import { TOTAL as TOTAL_BAILE } from "./videos/historia3d/baile/story";
import { Risa } from "./videos/historia3d/risa/Risa";
import { TOTAL as TOTAL_RISA } from "./videos/historia3d/risa/story";
import { Verano } from "./videos/historia3d/verano/Verano";
import { TOTAL as TOTAL_VERANO } from "./videos/historia3d/verano/story";
import { Hedor } from "./videos/historia3d/hedor/Hedor";
import { TOTAL as TOTAL_HEDOR } from "./videos/historia3d/hedor/story";
import { Cerdo } from "./videos/historia3d/cerdo/Cerdo";
import { TOTAL as TOTAL_CERDO } from "./videos/historia3d/cerdo/story";
import { Carne } from "./videos/historia3d/carne/Carne";
import { TOTAL as TOTAL_CARNE } from "./videos/historia3d/carne/story";
import { Papa } from "./videos/historia3d/papa/Papa";
import { TOTAL as TOTAL_PAPA } from "./videos/historia3d/papa/story";
import { Bombas } from "./videos/historia3d/bombas/Bombas";
import { TOTAL as TOTAL_BOMBAS } from "./videos/historia3d/bombas/story";
import { Eiffel } from "./videos/historia3d/eiffel/Eiffel";
import { TOTAL as TOTAL_EIFFEL } from "./videos/historia3d/eiffel/story";
// Registra cada short nuevo aquí, con su propio id.
export const Root: React.FC = () => (
  <>
    <Composition id="Melaza" component={Melaza} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Banner" component={Banner} durationInFrames={1} fps={30} width={2560} height={1440} />
    <Composition id="Perfil" component={Perfil} durationInFrames={1} fps={30} width={1080} height={1080} />
    <Composition id="Whisky" component={Whisky} durationInFrames={TOTAL_WHISKY} fps={30} width={1080} height={1920} />
    <Composition id="Baile" component={Baile} durationInFrames={TOTAL_BAILE} fps={30} width={1080} height={1920} />
    <Composition id="Risa" component={Risa} durationInFrames={TOTAL_RISA} fps={30} width={1080} height={1920} />
    <Composition id="Verano" component={Verano} durationInFrames={TOTAL_VERANO} fps={30} width={1080} height={1920} />
    <Composition id="Hedor" component={Hedor} durationInFrames={TOTAL_HEDOR} fps={30} width={1080} height={1920} />
    <Composition id="Cerdo" component={Cerdo} durationInFrames={TOTAL_CERDO} fps={30} width={1080} height={1920} />
    <Composition id="Carne" component={Carne} durationInFrames={TOTAL_CARNE} fps={30} width={1080} height={1920} />
    <Composition id="Papa" component={Papa} durationInFrames={TOTAL_PAPA} fps={30} width={1080} height={1920} />
    <Composition id="Bombas" component={Bombas} durationInFrames={TOTAL_BOMBAS} fps={30} width={1080} height={1920} />
    <Composition id="Eiffel" component={Eiffel} durationInFrames={TOTAL_EIFFEL} fps={30} width={1080} height={1920} />
    <Composition id="Emu" component={Emu} durationInFrames={TOTAL_EMU} fps={FPS} width={1080} height={1920} />
    <Composition id="Hielo" component={Hielo} durationInFrames={TOTAL_HIELO} fps={30} width={1080} height={1920} />
    <Composition id="Voz" component={Voz} durationInFrames={TOTAL_VOZ} fps={30} width={1080} height={1920} />
    <Composition id="Bostezo" component={Bostezo} durationInFrames={TOTAL_BOSTEZO} fps={30} width={1080} height={1920} />
    <Composition id="Pan" component={Pan} durationInFrames={TOTAL_PAN} fps={30} width={1080} height={1920} />
    <Composition id="Cerveza" component={Cerveza} durationInFrames={TOTAL_CERVEZA} fps={30} width={1080} height={1920} />
    <Composition id="Palomares" component={Palomares} durationInFrames={TOTAL_PALOMARES} fps={30} width={1080} height={1920} />
    <Composition id="Acertijo3D" component={Acertijo3D} durationInFrames={TOTAL_ACERTIJO} fps={30} width={1080} height={1920} />
    <Composition id="CartoonPrueba" component={CartoonPrueba} durationInFrames={TOTAL_CARTOON} fps={30} width={1080} height={1920} />
    <Composition id="BrainPlastilina" component={BrainPlastilina} durationInFrames={TOTAL_ESTILO} fps={30} width={1080} height={1920} />
    <Composition id="BrainAnime" component={BrainAnime} durationInFrames={TOTAL_ESTILO} fps={30} width={1080} height={1920} />
    <Composition id="BrainPixel" component={BrainPixel} durationInFrames={TOTAL_ESTILO} fps={30} width={1080} height={1920} />
    <Composition id="BrainFlat" component={BrainFlat} durationInFrames={TOTAL_ESTILO} fps={30} width={1080} height={1920} />
    <Composition id="Brain3D" component={Brain3D} durationInFrames={TOTAL_ESTILO} fps={30} width={1080} height={1920} />
    <Composition id="BrainInk" component={BrainInk} durationInFrames={TOTAL_ESTILO} fps={30} width={1080} height={1920} />
    <Composition id="EiffelInk" component={EiffelInk} durationInFrames={EIFFEL_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="WombatClay" component={WombatClay} durationInFrames={WOMBAT_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="CleopatraFlat" component={CleopatraFlat} durationInFrames={CLEO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="VenusPixel" component={VenusPixel} durationInFrames={VENUS_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="JulianeCartoon" component={JulianeCartoon} durationInFrames={JULIANE_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Canas" component={Canas} durationInFrames={CANAS_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Huellas" component={Huellas} durationInFrames={HUELLAS_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Entrevista" component={Entrevista} durationInFrames={ENTREVISTA_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Diagrama" component={Diagrama} durationInFrames={RAYO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Munecos" component={Munecos} durationInFrames={JUICIO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="FeoPrueba" component={FeoPrueba} durationInFrames={FEO_PRUEBA_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Feo" component={Feo} durationInFrames={FEO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Autolavado" component={Autolavado} durationInFrames={AUTOLAVADO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Metro" component={Metro} durationInFrames={METRO_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="Gallina" component={Gallina} durationInFrames={GALLINA_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="PreciosExplainer" component={PreciosExplainer} durationInFrames={PRECIOS_TOTAL} fps={30} width={1080} height={1920} />
    <Composition id="PuertaExplainer" component={PuertaExplainer} durationInFrames={PUERTA_TOTAL} fps={30} width={1080} height={1920} />
    {AUTOS.map((a) => <Composition key={a.comp} id={a.comp} component={AutoShort} defaultProps={{ d: a.d }} durationInFrames={a.d.total} fps={30} width={1080} height={1920} />)}
    <Composition id="AvatarPorque" component={Avatar} durationInFrames={3} fps={30} width={1080} height={1080} />
  </>
);
