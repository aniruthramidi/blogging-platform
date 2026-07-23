/**
 * Format standard pagination response metadata
 */
function getPaginationMeta(totalItems, page, limit) {
  const totalPages = Math.ceil(totalItems / limit) || 1;
  const currentPage = Math.max(1, parseInt(page, 10));
  
  return {
    totalItems,
    totalPages,
    currentPage,
    limit: parseInt(limit, 10),
    hasNextPage: currentPage < totalPages,
    hasPrevPage: currentPage > 1
  };
}

module.exports = { getPaginationMeta };
