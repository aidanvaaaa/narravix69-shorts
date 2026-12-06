import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { PigeonShort, PIGEON_FRAMES } from "./videos/pigeon/Pigeon";
import { TsunamiShort, TSUNAMI_FRAMES } from "./videos/tsunami/Tsunami";
import { LampShort, LAMP_FRAMES } from "./videos/lamp/Lamp";
import { GermsShort, GERMS_FRAMES } from "./videos/germs/Germs";
import { MonaShort, MONA_FRAMES } from "./videos/mona/Mona";
import { EiffelShort, EIFFEL_FRAMES } from "./videos/eiffel/Eiffel";
import { JuiceShort, JUICE_FRAMES } from "./videos/juice/Juice";
import { TogoShort, TOGO_FRAMES } from "./videos/togo/Togo";
import { MinceShort, MINCE_FRAMES } from "./videos/mince/Mince";
import { VanShort, VAN_FRAMES } from "./videos/van/Van";
import { HachiShort, HACHI_FRAMES } from "./videos/hachi/Hachi";
import { WindShort, WIND_FRAMES } from "./videos/wind/Wind";
import { SadakoShort, SADAKO_FRAMES } from "./videos/sadako/Sadako";
import { LadderShort, LADDER_FRAMES } from "./videos/ladder/Ladder";
import { QuakeShort, QuakeShortFlat, QUAKE_FRAMES } from "./videos/quake/Quake";
import { MansaShort, MANSA_FRAMES } from "./videos/mansa/Mansa";
import { DanceShort, DANCE_FRAMES } from "./videos/dance/Dance";
import { TulipShort, TULIP_FRAMES } from "./videos/tulip/Tulip";
import { BrascoShort, BRASCO_FRAMES } from "./videos/brasco/Brasco";
import { TitleStyles, TITLE_STYLES_FRAMES } from "./videos/brasco/BTitles";
import { CharacterSheet, CharacterChoices, CharacterPrototypes, PROTO_H } from "./videos/charsheet/CharSheet";
import { TestCube } from "./Test";

export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="PigeonShort" component={PigeonShort} durationInFrames={PIGEON_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TsunamiShort" component={TsunamiShort} durationInFrames={TSUNAMI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LampShort" component={LampShort} durationInFrames={LAMP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TogoShort" component={TogoShort} durationInFrames={TOGO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MinceShort" component={MinceShort} durationInFrames={MINCE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VanShort" component={VanShort} durationInFrames={VAN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="QuakeShort" component={QuakeShort} durationInFrames={QUAKE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MansaShort" component={MansaShort} durationInFrames={MANSA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="DanceShort" component={DanceShort} durationInFrames={DANCE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TulipShort" component={TulipShort} durationInFrames={TULIP_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TitleStyles" component={TitleStyles} durationInFrames={TITLE_STYLES_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BrascoShort" component={BrascoShort} durationInFrames={BRASCO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="CharacterPrototypes" component={CharacterPrototypes} durationInFrames={1} fps={30} width={1920} height={PROTO_H} />
    <Composition id="CharacterChoices" component={CharacterChoices} durationInFrames={1} fps={30} width={1920} height={1080} />
    <Composition id="QuakeShortFlat" component={QuakeShortFlat} durationInFrames={QUAKE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LadderShort" component={LadderShort} durationInFrames={LADDER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="SadakoShort" component={SadakoShort} durationInFrames={SADAKO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WindShort" component={WindShort} durationInFrames={WIND_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HachiShort" component={HachiShort} durationInFrames={HACHI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="JuiceShort" component={JuiceShort} durationInFrames={JUICE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="EiffelShort" component={EiffelShort} durationInFrames={EIFFEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="MonaShort" component={MonaShort} durationInFrames={MONA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GermsShort" component={GermsShort} durationInFrames={GERMS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TestCube" component={TestCube} durationInFrames={60} fps={30} width={1080} height={1920} />
  </>
);
