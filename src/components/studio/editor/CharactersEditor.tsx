"use client";

import { TrashIcon } from "@/components/app/icons";
import { characterRoles, type Character } from "@/lib/studio/types";
import { inputClass, Select, textOptions, TextButton } from "./fields";

export const characterColors = ["#E5533D", "#4FB3FF", "#C6F432", "#FF4FD8", "#F4C66B", "#6BB7A8"];

export function CharactersEditor({
  characters,
  onChange,
  onAdd,
  onRemove,
}: {
  characters: Character[];
  onChange: (id: string, patch: Partial<Character>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div>
      {characters.length === 0 && (
        <p className="mb-4 text-sm text-zinc-500">No characters yet. Add the people (or creatures) we&apos;ll meet.</p>
      )}
      <ul className="grid gap-4 md:grid-cols-2">
        {characters.map((character, index) => {
          const label = character.name.trim() || `Character ${index + 1}`;
          return (
            <li key={character.id} className="rounded-xl border border-line bg-ink/40 p-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold text-ink"
                  style={{ background: characterColors[index % characterColors.length] }}
                >
                  {character.name.trim()[0]?.toUpperCase() ?? "?"}
                </span>
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    aria-label={`${label}: name`}
                    value={character.name}
                    onChange={(e) => onChange(character.id, { name: e.target.value.toUpperCase() })}
                    placeholder="NAME"
                    className={`${inputClass} h-9 font-mono font-semibold tracking-wide`}
                  />
                  <div className="flex gap-2">
                    <Select
                      aria-label={`${label}: role`}
                      options={textOptions(characterRoles)}
                      value={character.role}
                      onValueChange={(role) => onChange(character.id, { role })}
                    />
                    <input
                      aria-label={`${label}: who they are`}
                      value={character.description}
                      onChange={(e) => onChange(character.id, { description: e.target.value })}
                      placeholder="lighthouse keeper, 70s"
                      className={`${inputClass} h-9 min-w-0 flex-1`}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(character.id)}
                  aria-label={`Remove ${label}`}
                  className="text-zinc-500 hover:text-red-400"
                >
                  <TrashIcon />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                <CharacterDetail
                  id={`${character.id}-look`}
                  label="Look"
                  value={character.look}
                  placeholder="What we see: face, clothes, the one detail we remember"
                  onChange={(look) => onChange(character.id, { look })}
                />
                <CharacterDetail
                  id={`${character.id}-voice`}
                  label="Voice"
                  value={character.voice}
                  placeholder="How they sound: age, pace, accent, mood"
                  onChange={(voice) => onChange(character.id, { voice })}
                />
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4">
        <TextButton onClick={onAdd}>+ Add character</TextButton>
      </div>
    </div>
  );
}

function CharacterDetail({
  id,
  label,
  value,
  placeholder,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-[11px] font-medium tracking-wide text-zinc-500 uppercase">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${inputClass} h-9`}
      />
    </div>
  );
}
