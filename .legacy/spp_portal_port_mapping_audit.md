# Raport Audytowy Mapowania Portów dla SPP-Portal

Na podstawie weryfikacji konfiguracji FEW Platform (i obecnej na serwerze "czarnej listy") oraz analizy plików infrastrukturalnych (docker-compose.yml) i deweloperskich SPP-Portal, poniżej znajduje się pełne mapowanie portów dla naszego serwisu:

- **Czarna Lista Portów Hostujących** (nie wolno ich przypisywać w kontenerach wystawionych na zewnątrz!):
  `80`, `3000`(FEW backend wew.), `5173`, `5432`, `5433`, `6379`, `6380`, `13000`, `13001`

| Nazwa Serwisu SPP-Portal | Wewnętrzny Port Kontenera | Zewnętrzny Port Hosta (Mapowanie) | Status Konfliktu / Notatka |
| :--- | :--- | :--- | :--- |
| **Baza Danych (`spp_db`)** | `5432` | **`5434`** | BEZPIECZNY (omija 5432 i 5433 zajęte przez platformę) |
| **Backend API (`spp_api`)** | `3000` | **`3001`** | BEZPIECZNY (omija 13000 platformy) |
| **Frontend Web (`spp_web`)** | `5174` | **`8081`** | BEZPIECZNY (omija 80 w nginx i 5173 platformy) |

*Uwaga: W pliku deweloperskim `backend/.env` (jeżeli backend odpalany bez kontenera) zmieniony został sztywny port połącznia z `5433` (konfliktowy z FEW dev DB) na aktualny nasz otwarty port `5434`.*
