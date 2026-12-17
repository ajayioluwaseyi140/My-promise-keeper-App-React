/**
 * @typedef {Object} PromiseOccurrence
 * @property {string|Date|null} dueDate
 * @property {"PENDING"|"IN_PROGRESS"|"FULFILLED"|"CANCELLED"} status
 * @property {string|Date|null} [completedAt]
 *
 * @typedef {Object} TrackedPromise
 * @property {number|string} [id]
 * @property {number|string} [promiseId]
 * @property {"ONE_TIME"|"CONTINUOUS"} [promiseType]
 * @property {"DAILY"|"WEEKLY"|"MONTHLY"|null} [recurrenceFrequency]
 * @property {number} [fulfilledCount]
 * @property {number} [cancelledCount]
 * @property {PromiseOccurrence[]} [occurrences]
 */

async function request(apiUrl, token, path, options = {}) {
  const response = await fetch(`${apiUrl}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    // Some successful API responses may not include a JSON body.
  }

  if (!response.ok) {
    const validationErrors = data.errors
      ? Array.isArray(data.errors)
        ? data.errors.map((item) => item.message || item.msg || String(item))
        : Object.values(data.errors)
            .flat()
            .map((item) => item.message || item.msg || String(item))
      : [];
    const error = new Error(
      data.message ||
        validationErrors.join(" ") ||
        "The request could not be completed.",
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const promiseApi = {
  async getAll(apiUrl, token) {
    const data = await request(apiUrl, token, "/promise/allPromises");
    return Array.isArray(data.allPromises) ? data.allPromises : [];
  },

  async getOne(apiUrl, token, id) {
    const data = await request(apiUrl, token, `/promise/single/${id}`);
    return data.promise;
  },

  async create(apiUrl, token, payload) {
    return request(apiUrl, token, "/promise/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  async update(apiUrl, token, payload) {
    return request(apiUrl, token, "/promise/update", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async updateDeadline(apiUrl, token, promiseId, payload) {
    return request(apiUrl, token, `/promise/update-deadline/${promiseId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async complete(apiUrl, token, promiseId, occurrenceId = null) {
    const targetId = occurrenceId ?? promiseId;
    return request(
      apiUrl,
      token,
      `/promise/complete/${promiseId}/${targetId}`,
      {
        method: "POST",
        body: JSON.stringify({}),
      },
    );
  },

  async missOccurrence(apiUrl, token, promiseId, occurrenceId) {
    return request(
      apiUrl,
      token,
      `/promise/miss/${promiseId}/${occurrenceId}`,
      {
        method: "POST",
        body: JSON.stringify({}),
      },
    );
  },

  async correctOccurrence(
    apiUrl,
    token,
    promiseId,
    occurrenceId,
    correctionReason,
  ) {
    return request(
      apiUrl,
      token,
      `/promise/correct/${promiseId}/${occurrenceId}`,
      {
        method: "PUT",
        body: JSON.stringify({ correctionReason }),
      },
    );
  },

  async remove(apiUrl, token, id) {
    return request(apiUrl, token, `/promise/delete/${id}`, {
      method: "DELETE",
    });
  },
};
