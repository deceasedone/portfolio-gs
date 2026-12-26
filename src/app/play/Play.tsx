'use client';

import { useEffect, useEffectEvent, useRef, useState, type MouseEvent } from 'react';
import { Ending } from './Ending';
import { forget, remember, rememberEnding, useMemory } from './memory';
import { Panel } from './Panel';
import { createSound, type Cue, type Sound } from './sound';
import type { Place } from './street';
import { Valley } from './Valley';
import { ValleyMap } from './ValleyMap';

/** A button clicked with the mouse lets go of the keyboard, so Space goes back to jumping. */
const letGo = (e: MouseEvent<HTMLButtonElement>) => { if (!e.currentTarget.matches(':focus-visible')) e.currentTarget.blur(); };

export function Play({ places, stars }: { places: Place[]; stars: number }) {
  const [near, setNear] = useState<number | null>(null);
  const [here, setHere] = useState(0);                          // the closest place, for the map
  const [open, setOpen] = useState<number | null>(null);        // the place being looked at
  const [pick, setPick] = useState<number | null>(null);        // the object picked up there
  const [last, setLast] = useState(0);                          // where it goes back on the shelf
  const [map, setMap] = useState(false);
  const [finale, setFinale] = useState(0);                      // counts up each time the ending plays
  const [thanks, setThanks] = useState(false);                  // the ending's words
  const [loud, setLoud] = useState(false);
  const { seen, ended } = useMemory();
  const byKeyboard = useRef(false), sound = useRef<Sound | null>(null), timer = useRef(0);

  const found = {
    stars: places.flatMap(p => p.items ?? []).filter(i => i.star !== undefined && seen.has(i.id)).map(i => i.star!),
    lamps: (places.find(p => p.art === 'garden')?.items ?? []).flatMap((it, i) => (seen.has(it.id) ? [i] : [])),
  };
  const lit = found.stars.length;
  const cue = (name: Cue, n?: number) => sound.current?.cue(name, n);

  const celebrate = () => {
    rememberEnding();
    setFinale(n => n + 1);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setThanks(true), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 10500);   // after the lanterns have filled the sky
  };
  const quietDown = () => { clearTimeout(timer.current); setThanks(false); };

  const visit = (i: number) => {
    if (open === null) byKeyboard.current = !map && !!document.activeElement?.matches('button:focus-visible');
    quietDown();
    cue('open');
    setMap(false); setOpen(i); setPick(null); setLast(0);
  };
  const leave = () => {
    setOpen(null); setPick(null); setMap(false);
    if (stars && lit === stars && !ended) celebrate();   // the last star is lit and nothing is in the way of the sky
  };
  const close = () => {
    if (open !== null && byKeyboard.current) document.getElementById(`spot-${places[open].id}`)?.focus({ preventScroll: true }); // back to where Tab had got to
    leave();
  };
  const choose = (item: number | null) => {
    cue(item === null ? 'put' : 'pick');
    setPick(item);
    if (item === null || open === null) return;
    setLast(item);
    remember(places[open].items![item].id);
  };
  const toggleMap = () => {
    cue(map ? 'put' : 'open');
    if (map) { leave(); return; }
    quietDown();
    setOpen(null); setPick(null); setMap(true);
  };
  const toggleSound = () => {
    sound.current ??= createSound();
    sound.current.turn(!loud);
    setLoud(!loud);
  };

  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.code === 'KeyM') toggleMap();
    if (e.code === 'Escape' && thanks) quietDown();
  });
  useEffect(() => {
    const listen = (e: KeyboardEvent) => onKey(e);
    addEventListener('keydown', listen);
    return () => { removeEventListener('keydown', listen); clearTimeout(timer.current); sound.current?.close(); sound.current = null; };
  }, []);

  const place = open === null ? null : places[open], item = pick === null ? null : place?.items?.[pick];
  const [keys, touch] = map ? ['Arrow keys to choose, E to go there', 'Tap a place to go there']
    : !place ? ['Arrow keys to walk, space to jump, E to look', 'Hold a side to walk, tap a place to look']
    : item ? ['Left and right for the next one, E to go back', 'Tap the street to walk on']
    : !place.items?.length ? ['Arrow keys to walk on, E to close', 'Tap the street to walk on']
    : ['Arrow keys to choose, E to pick up, Esc to leave', 'Tap something to pick it up'];

  return (
    <main>
      <Valley spots={places} stars={stars} open={open} near={near} pick={pick} star={item?.star ?? null} found={found} busy={map} finale={finale}
        onNear={setNear} onPass={setHere} onOpen={visit} onLeave={leave} onCue={cue} />
      {place && <Panel place={place} pick={pick} last={last} seen={seen} onPick={choose} onClose={close} onWalk={leave} />}
      {map && <ValleyMap places={places} seen={seen} here={here} ended={ended} onGo={visit} onClose={toggleMap} onReplay={() => { setMap(false); celebrate(); }} onForget={forget} />}
      {thanks && !place && !map && <Ending stars={stars} onHello={() => visit(places.findIndex(p => p.id === 'contact'))} onClose={quietDown} />}
      <div className="hud" id="play-hud">
        <div>
          <h1>Lantern Valley</h1>
          <p role="status">
            {!lit ? 'Take a walk to meet me, my work and my AI experiments.'
              : lit < stars ? `Stars lit: ${lit} of ${stars}` : 'Every star is lit. Thanks for looking around.'}
          </p>
        </div>
        <div className="side">
          <p className="tools">
            <button type="button" onClick={e => { letGo(e); toggleMap(); }} aria-expanded={map}><kbd>M</kbd>Map</button>
            <button type="button" onClick={e => { letGo(e); toggleSound(); }} aria-pressed={loud}>Sound {loud ? 'on' : 'off'}</button>
          </p>
          <p className="keys"><span className="for-keys">{keys}</span><span className="for-touch">{touch}</span></p>
        </div>
      </div>
    </main>
  );
}
