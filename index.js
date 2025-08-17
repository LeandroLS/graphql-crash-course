'use strict'

import { mercurius } from "mercurius"
import { schema } from "./schema.js"
import Fastify from "fastify"
import db from "./local_db.js"

const app = Fastify()

const resolvers = {
  Query: {
    games: async () => {
      return db.games
    },
    game: async (_, { id }) => {
      return db.games.find(game => game.id === id)
    },
    authors: async () => {
      return db.authors
    },
    author: async (_, { id }) => {
      return db.authors.find(author => author.id === id)
    },
    reviews: async () => {
      return db.reviews
    },
    review: async (_, { id }) => {
      return db.reviews.find(review => review.id === id)
    }
  },
  Mutation: {
    deleteGame: async (_, { id }) => {
      db.games = db.games.filter(game => game.id !== id)
      db.reviews = db.reviews.filter(review => review.game_id !== id)
      return db.games
    },
    addGame: async (_, { game }) => {
      const newGame = {
        id: String(db.games.length + 1),
        ...game
      }
      db.games.push(newGame)
      return newGame
    },
    updateGame: async (_, { id, edits }) => {
      const game = db.games.find(game => game.id === id)
      if (!game) throw new Error('Game not found')
      Object.assign(game, edits)
      return game
    }
  },
  Author: {
    reviews(author) {
      return db.reviews.filter(review => review.author_id === author.id)
    }
  },
  Review: {
    game(review) {
      return db.games.find(game => game.id === review.game_id)
    },
    author(review) {
      return db.authors.find(author => author.id === review.author_id)
    }
  }
}

app.register(mercurius, {
  schema,
  resolvers,
  graphiql: true,
})

app.get('/', async function (req, reply) {
  reply.send({ hello: 'world' })
})

app.listen({ port: 3000 })