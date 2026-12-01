/** Short symbol guides for missions with a single equation and no related gallery model. */
export const SYMBOLS: Record<number, [string, string][]> = {
  0: [['j', 'One location or operating option'], ['J', 'All the options you are considering'], ['V(j\\mid\\cdot)', 'The value of option j, given your business model, customers, and channels'], ['B', 'The most you can afford to commit']],
  1: [['w_k', 'How important benefit k is, with all weights adding to 1'], ['x_{jk}', 'How well place j delivers benefit k'], ['C(j)', 'The cost of place j on the same scale as the benefits']],
  9: [['R(j)', 'Residents near location j'], ['E(j)', 'Jobs near location j'], ['V(j)', 'Visitors near location j'], ['A(j)', 'How easy the location is to reach'], ['\\varepsilon(j)', 'Everything the model leaves out']],
  11: [['\\text{ft}^2', 'Rentable floor area in square feet. It can include a share of common space'], ['12', 'Months per year. Skip this step when the quote is already monthly']],
  15: [['p_{jk}', 'The chance of event k at location j'], ['L_{jk}', 'The loss if event k happens at location j']],
  17: [['S_j', 'The ranking score of option j'], ['\\wedge', 'And. All three conditions must hold'], ['j^{*}', 'The option you choose']],
}
