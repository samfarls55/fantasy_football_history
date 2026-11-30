declare namespace App {
  interface Locals {
    /** The league's logos and headshots, set when a league page opens. */
    art?: import('./history/artwork.ts').LeagueArt;
  }
}
