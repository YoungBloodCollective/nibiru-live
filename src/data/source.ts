import { ACTIVITY_BY_POI, type LeaderboardEntry } from './activities'
import { CHALLENGES, type Challenge } from './challenges'
import { FOOD, type FoodStand } from './food'
import { EVENT, LINEUP, type SetSlot } from './lineup'
import { POIS, type Poi } from './venue'
import { post, type BusEvent } from '../state/bus'

export type EventInfo = typeof EVENT

export interface DataSource {
  getEvent(): Promise<EventInfo>
  getPois(): Promise<Poi[]>
  getStageSlots(): Promise<SetSlot[]>
  getChallenges(): Promise<Challenge[]>
  getFoodStands(): Promise<FoodStand[]>
  getLeaderboard(activityId: string): Promise<LeaderboardEntry[]>
}

export interface EventSink {
  send(e: BusEvent): void
}

const later = <T,>(v: T, ms: number) => new Promise<T>(r => setTimeout(() => r(v), ms))

export class DemoDataSource implements DataSource {
  constructor(private latency: () => number = () => 150 + Math.random() * 150) {}
  getEvent() { return later(EVENT, this.latency()) }
  getPois() { return later(POIS, this.latency()) }
  getStageSlots() { return later(LINEUP, this.latency()) }
  getChallenges() { return later(CHALLENGES, this.latency()) }
  getFoodStands() { return later(FOOD, this.latency()) }
  getLeaderboard(activityId: string) { return later(ACTIVITY_BY_POI[activityId]?.seed ?? [], this.latency()) }
}

const todo = (what: string) => Promise.reject(new Error(`NibiruDataSource.${what}: neimplementat. Pașii de integrare sunt în HANDOFF.md, la „Integrare”.`))

export class NibiruDataSource implements DataSource {
  constructor(readonly baseUrl: string) {}
  getEvent(): Promise<EventInfo> { return todo('getEvent') }
  getPois(): Promise<Poi[]> { return todo('getPois') }
  getStageSlots(): Promise<SetSlot[]> { return todo('getStageSlots') }
  getChallenges(): Promise<Challenge[]> { return todo('getChallenges') }
  getFoodStands(): Promise<FoodStand[]> { return todo('getFoodStands') }
  getLeaderboard(_activityId: string): Promise<LeaderboardEntry[]> { return todo('getLeaderboard') }
}

export const localSink: EventSink = { send: post }

export function beaconSink(url: string): EventSink {
  return { send: e => { navigator.sendBeacon?.(url, new Blob([JSON.stringify(e)], { type: 'application/json' })) } }
}

export function fanout(...sinks: EventSink[]): EventSink {
  return { send: e => sinks.forEach(s => s.send(e)) }
}

const url = import.meta.env.VITE_EVENTS_URL as string | undefined
export const sink: EventSink = url ? fanout(localSink, beaconSink(url)) : localSink
