export type PlayerPosition = "GK" | "DEF" | "MID" | "FWD";

export type MockPlayer = {
  id: number;
  name: string;
  club: string;
  position: PlayerPosition;
  initials: string;
  price: number;
  image?: string | null;
  clubLogo?: string | null;
};

export const mockPlayers: MockPlayer[] = [
  { id: 1, name: "Youssef El Fahli", club: "RS Berkane", position: "FWD", initials: "YF", price: 9.5 },
  { id: 2, name: "Ayoub El Kaabi", club: "Wydad AC", position: "FWD", initials: "AK", price: 9 },
  { id: 3, name: "Hamza Igamane", club: "AS FAR", position: "FWD", initials: "HI", price: 8 },
  { id: 4, name: "Yahya Jabrane", club: "Wydad AC", position: "MID", initials: "YJ", price: 8.5 },
  { id: 5, name: "Mohamed Rabie Hrimat", club: "AS FAR", position: "MID", initials: "RH", price: 8 },
  { id: 6, name: "Oussama Targhalline", club: "Raja CA", position: "MID", initials: "OT", price: 7 },
  { id: 7, name: "Achraf Dari", club: "Wydad AC", position: "DEF", initials: "AD", price: 6 },
  { id: 8, name: "Abdelmoumene Boutouil", club: "Raja CA", position: "DEF", initials: "AB", price: 5.5 },
  { id: 9, name: "Mehdi Benabid", club: "AS FAR", position: "GK", initials: "MB", price: 4.5 },
  { id: 10, name: "Amine El Khabchi", club: "FUS Rabat", position: "GK", initials: "AK", price: 4 },
  { id: 11, name: "Ismail Mokadem", club: "RS Berkane", position: "DEF", initials: "IM", price: 5.5 },
  { id: 12, name: "Zakaria Hadraf", club: "Mouloudia Oujda", position: "DEF", initials: "ZH", price: 4.5 },
  { id: 13, name: "Yassine Jarmouni", club: "FUS Rabat", position: "DEF", initials: "YJ", price: 4.5 },
  { id: 14, name: "Anas El Haddaoui", club: "FUS Rabat", position: "MID", initials: "AH", price: 6 },
  { id: 15, name: "Hamza El Moussaoui", club: "Mouloudia Oujda", position: "MID", initials: "HE", price: 6.5 },
];

export const startingXI = [
  mockPlayers[0], mockPlayers[1], mockPlayers[2], mockPlayers[3], mockPlayers[4],
  mockPlayers[5], mockPlayers[6], mockPlayers[7], mockPlayers[8],
];
