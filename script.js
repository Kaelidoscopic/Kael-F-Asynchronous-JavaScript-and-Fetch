const API_BASE = "https://pokeapi.co/api/v2/pokemon/";
const searchForm = document.getElementById("searchForm");
const pokeInput = document.getElementById("pokeInput");
const statusEl = document.getElementById("status");
const pokeImg = document.getElementById("pokeImg");
const pokeAudio = document.getElementById("pokeAudio");
const moveSelects = 
[
  document.getElementById("move1"),
  document.getElementById("move2"),
  document.getElementById("move3"),
  document.getElementById("move4"),
];
const addBtn = document.getElementById("addBtn");
const teamList = document.getElementById("teamList");
let currentPokemon = null;
function setStatus(msg, isError = false) 
{
  statusEl.textContent = msg;
  statusEl.style.color = isError ? "#b00020" : "#1a1a1a";
}

function clearPreview() 
{
  currentPokemon = null;
  pokeImg.removeAttribute("src");
  pokeImg.alt = "Pokemon sprite will appear here";
  pokeAudio.removeAttribute("src");
  pokeAudio.load();
  moveSelects.forEach((sel) => 
  {
    sel.innerHTML = "";
    sel.disabled = true;
  });
  addBtn.disabled = true;
}

function toTitleCase(str) 
{
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function fillMoves(moves) 
{
  const optionsHtml = [
    `<option value="">Select a move</option>`,
    ...moves.map((m) => `<option value="${m}">${m}</option>`),
  ].join("");
  moveSelects.forEach((sel) => 
  {
    sel.innerHTML = optionsHtml;
    sel.disabled = false;
  });
}

function getSelectedMoves() 
{
  return moveSelects.map((sel) => sel.value).filter((v) => v && v.trim().length > 0);
}

function enableAddIfReady() 
{
  if (!currentPokemon) 
  {
    addBtn.disabled = true;
    return;
  }
  const selected = getSelectedMoves();
  addBtn.disabled = selected.length === 0;
}

moveSelects.forEach((sel) => sel.addEventListener("change", enableAddIfReady));

async function fetchPokemon(query) 
{
  const cleaned = query.trim().toLowerCase();
  if (!cleaned) return null;
  const url = API_BASE + encodeURIComponent(cleaned);
  const resp = await fetch(url);
  if (!resp.ok) return null;
  return await resp.json();
}

function pickSprite(data) 
{
  return (data?.sprites?.front_default || data?.sprites?.other?.["official-artwork"]?.front_default || "");
}

function pickCry(data) 
{
  return data?.cries?.latest || data?.cries?.legacy || "";
}

function extractMoveNames(data) 
{
  const names = (data?.moves || []).map((m) => m?.move?.name).filter(Boolean);
  const unique = Array.from(new Set(names));
  unique.sort((a, b) => a.localeCompare(b));
  return unique;
}

searchForm.addEventListener("submit", async (e) => 
{
  e.preventDefault();
  const query = pokeInput.value;
  clearPreview();
  setStatus("Loading...");
  try 
  {
    const data = await fetchPokemon(query);
    if (!data) 
    {
      setStatus("Pokemon not found. Try a name (pikachu) or an ID (25).", true);
      return;
    }
    const spriteUrl = pickSprite(data);
    const cryUrl = pickCry(data);
    const moveNames = extractMoveNames(data);
    currentPokemon = 
    {
      id: data.id,
      name: data.name,
      spriteUrl,
      cryUrl,
      moves: moveNames,
    };
    if (spriteUrl) 
    {
      pokeImg.src = spriteUrl;
      pokeImg.alt = `${data.name} sprite`;
    } 
    else 
    {
      pokeImg.alt = "No sprite available";
    }
    if (cryUrl) 
    {
      pokeAudio.src = cryUrl;
      pokeAudio.load();
    } 
    else 
    {
      pokeAudio.removeAttribute("src");
      pokeAudio.load();
    }
    fillMoves(moveNames);
    setStatus(`Loaded: ${toTitleCase(data.name)} (#${data.id})`);
    enableAddIfReady();
  } catch (err) 
  {
    setStatus("Something went wrong while fetching data.", true);
  }
});

addBtn.addEventListener("click", () => 
{
  if (!currentPokemon) return;
  const selectedMoves = getSelectedMoves();
  if (selectedMoves.length === 0) return;
  const item = document.createElement("div");
  item.className = "teamItem";
  const img = document.createElement("img");
  img.src = currentPokemon.spriteUrl || "";
  img.alt = `${currentPokemon.name} sprite`;
  const info = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = `${currentPokemon.name} (#${currentPokemon.id})`;
  title.style.textTransform = "capitalize";
  const list = document.createElement("ul");
  selectedMoves.forEach((mv) => 
  {
    const li = document.createElement("li");
    li.textContent = mv;
    list.appendChild(li);
  });
  info.appendChild(title);
  info.appendChild(list);
  item.appendChild(img);
  item.appendChild(info);
  teamList.appendChild(item);
  setStatus(`Added ${toTitleCase(currentPokemon.name)} to your team.`);
});