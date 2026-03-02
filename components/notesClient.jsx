"use client";
import React, { useState } from 'react'
import toast from 'react-hot-toast';

const NotesClient = ({ initialNotes }) => {
    const [notes, setNotes] = useState(initialNotes)
    const [title, setTitle] = useState("")
    const [content, setContent] = useState("")
    const [loading, setLoading] = useState(false)

    const [editingId, setEditingId] = useState(null)
    const [editTitle, setEditTitle] = useState("")
    const [editContent, setEditContent] = useState("")
    const createNote = async (e) => {
        e.preventDefault();
        if (!title.trim() || !content.trim()) return;
        setLoading(true)
        try {
            const response = await fetch("/api/notes", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, content })
            })
            const result = await response.json()

            if (result.success) {
                setNotes(prev => [result.data, ...prev])
                toast.success("Notes Created Successfully")
                setTitle("")
                setContent("")
            }

            setLoading(false)

        } catch (error) {
            console.log("Error creating note:", error)
            toast.error("Something went wrong")
        }
    };

    const deleteNote = async (id) => {
        try {
            const response = await fetch(`/api/notes/${id}`, {
                method: "DELETE"
            })
            const result = await response.json()

            if (result.success) {
                setNotes(notes.filter((note) => note._id !== id))
                toast.success("Notes Deleted Successfully")
            }
        } catch (error) {
            console.log("Error deleting notes")
            toast.error("Something Went Wrong")
        }
    }

    const updateNote = async (id) => {
        if (!editTitle.trim() || !editContent.trim()) return;
        setLoading(true)
        try {
            const response = await fetch(`/api/notes/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title: editTitle, content: editContent })
            })
            const result = await response.json()
            if (result.success) {
                setNotes(notes.map((note) => (note._id === id ? result.data : note)))
                setEditingId(null)
                setEditTitle("")
                setEditContent("")

            }
            setLoading(false)
        } catch (error) {
            console.error("Update error:", error)
            toast.error("Something went wrong")
        }
    }

    const startEdit = (note) => {
        setEditingId(note._id)
        setEditTitle(note.title)
        setEditContent(note.content)
    }

    const cancelEdit = (note) => {
        setEditingId(note._id)
        setEditTitle(note.title)
        setEditContent(note.content)
    }

    return (
        <div className='space-y-6'>
            <form onSubmit={createNote} className='bg-white p-6 rounded-lg shadow-md'>
                <h2 className='text-xl text-gray-800 font-semibold mb-4'>Create New Note</h2>
                <div className='space-y-4'>
                    <input
                        type='text'
                        placeholder='Note Title'
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        autoComplete="off"
                        suppressHydrationWarning
                        className='w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800'
                        required
                    />
                    <textarea
                        placeholder='Note Content'
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        rows={4}
                        className='w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800'
                    />
                    <button
                        type='Submit'
                        disabled={loading}
                        suppressHydrationWarning
                        className='bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600 disabled:opacity-50'>
                        {loading ? 'Creating...' : "Create Note"}
                    </button>
                </div>
            </form>
            <div className='space-y-4'>
                <h2 className='text-xl font-semibold'>Your Notes ({notes.length})</h2>
                {
                    notes.length === 0 ? (<p className='text-gray-500'>No Notes Yet. Create Your First Note Above</p>)
                        : (
                            notes.map((note) => (
                                <div key={note._id} className='bg-white p-6 rounded-lg shadow-md'>
                                    {
                                        editingId === note._id ? (
                                            <>
                                                <div className='space-y-4'>
                                                    <input
                                                        type="text"
                                                        value={editTitle}
                                                        onChange={(e) => setEditTitle(e.target.value)}
                                                        className="w-full p-3 border  border-gray-300 rounded-md focus:outline-none focus-ring-2 focus-ring-blue-500" required />

                                                    <textarea
                                                        placeholder='Note Content'
                                                        value={editContent}
                                                        onChange={(e) => setEditContent(e.target.value)}
                                                        rows={4}
                                                        className='w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800'
                                                    />
                                                    <div className="flex gap-2">
                                                        <button onClick={() => updateNote(note._id)}
                                                            disabled={loading}
                                                            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 disabled:opacity-500"
                                                        >
                                                            {loading ? "Saving..." : "Save"}
                                                        </button>
                                                        <button
                                                            onClick={cancelEdit}
                                                            className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gay-600"
                                                        >
                                                            Cancel
                                                        </button>
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <div className='flex justify-between items-start mb-2'>
                                                    <h3 className='text-lg font-semibold text-gray-800'>{note.title}</h3>
                                                    <div className='flex gap-2'>
                                                        <button onClick={() => startEdit(note)} className='text-blue-500 hover:text-blue-700 text-sm'>Edit</button>
                                                        <button onClick={() => deleteNote(note._id)} className='text-red-500 hover:text-red-700 text-sm'>Delete</button>
                                                    </div>
                                                </div>
                                                <p className='text-gray-700 mb-2'>{note.content}</p>
                                                <p className="text-sm text-gray-500">Created: {new Date(note.createdAt).toLocaleDateString("en-GB")}</p>
                                                {note.updatedAt !== note.createdAt && (
                                                    <p className='text-sm text-gray-500'>Updated: {new Date(note.updatedAt).toLocaleDateString("en-GB")}</p>
                                                )}
                                            </>
                                        )
                                    }

                                </div>
                            ))
                        )
                }
            </div>
        </div>
    )
}

export default NotesClient