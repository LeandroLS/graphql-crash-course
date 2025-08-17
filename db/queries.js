import pool from './connection.js'

// Game queries
export const getAllGames = async () => {
  const result = await pool.query('SELECT * FROM games ORDER BY id')
  return result.rows
}

export const getGameById = async (id) => {
  const result = await pool.query('SELECT * FROM games WHERE id = $1', [id])
  return result.rows[0]
}

export const addGame = async (title, platform) => {
  const result = await pool.query(
    'INSERT INTO games (title, platform) VALUES ($1, $2) RETURNING *',
    [title, platform]
  )
  return result.rows[0]
}

export const updateGame = async (id, title, platform) => {
  const setParts = []
  const values = []
  let valueIndex = 1

  if (title !== undefined) {
    setParts.push(`title = $${valueIndex}`)
    values.push(title)
    valueIndex++
  }

  if (platform !== undefined) {
    setParts.push(`platform = $${valueIndex}`)
    values.push(platform)
    valueIndex++
  }

  if (setParts.length === 0) {
    throw new Error('No fields to update')
  }

  values.push(id)
  const query = `UPDATE games SET ${setParts.join(', ')} WHERE id = $${valueIndex} RETURNING *`
  
  const result = await pool.query(query, values)
  return result.rows[0]
}

export const deleteGame = async (id) => {
  await pool.query('DELETE FROM games WHERE id = $1', [id])
  const result = await pool.query('SELECT * FROM games ORDER BY id')
  return result.rows
}

// Author queries
export const getAllAuthors = async () => {
  const result = await pool.query('SELECT * FROM authors ORDER BY id')
  return result.rows
}

export const getAuthorById = async (id) => {
  const result = await pool.query('SELECT * FROM authors WHERE id = $1', [id])
  return result.rows[0]
}

export const getReviewsByAuthorId = async (authorId) => {
  const result = await pool.query('SELECT * FROM reviews WHERE author_id = $1', [authorId])
  return result.rows
}

// Review queries
export const getAllReviews = async () => {
  const result = await pool.query('SELECT * FROM reviews ORDER BY id')
  return result.rows
}

export const getReviewById = async (id) => {
  const result = await pool.query('SELECT * FROM reviews WHERE id = $1', [id])
  return result.rows[0]
}

export const getReviewsByGameId = async (gameId) => {
  const result = await pool.query('SELECT * FROM reviews WHERE game_id = $1', [gameId])
  return result.rows
}

// Utility queries
export const checkIfTablesEmpty = async () => {
  const authorCount = await pool.query('SELECT COUNT(*) FROM authors')
  const gameCount = await pool.query('SELECT COUNT(*) FROM games')
  const reviewCount = await pool.query('SELECT COUNT(*) FROM reviews')
  
  return (
    parseInt(authorCount.rows[0].count) === 0 &&
    parseInt(gameCount.rows[0].count) === 0 &&
    parseInt(reviewCount.rows[0].count) === 0
  )
}