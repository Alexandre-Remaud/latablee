import { useState, type FormEvent } from "react"
import Modal from "@/components/Modal"

type Props = {
  name: string
  description?: string
  onSave: (data: { name: string; description: string }) => Promise<void>
  onClose: () => void
}

export default function EditCollectionModal(props: Props) {
  const [name, setName] = useState(props.name)
  const [description, setDescription] = useState(props.description ?? "")
  const [saving, setSaving] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    await props.onSave({ name: name.trim(), description: description.trim() })
    setSaving(false)
  }

  return (
    <Modal title="Modifier la collection" onClose={props.onClose}>
      <form onSubmit={handleSubmit}>
        <label htmlFor="collection-name" className="label-field">
          Nom
        </label>
        <input
          id="collection-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={100}
          required
          autoFocus
          className="input-field mb-4"
        />
        <label htmlFor="collection-description" className="label-field">
          Description
        </label>
        <textarea
          id="collection-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          rows={3}
          className="input-field"
        />
        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={props.onClose}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="px-4 py-2 text-sm font-medium text-white bg-warm-600 rounded-xl hover:bg-warm-700 transition-colors disabled:opacity-50"
          >
            Enregistrer
          </button>
        </div>
      </form>
    </Modal>
  )
}
