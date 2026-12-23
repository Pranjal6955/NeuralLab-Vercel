'use strict';
// Each step doubles as a caption for the interactive illustration.
const groups = [
  ['Foundations', ['neuron','activation']],
  ['Architectures', ['fnn','mlp','rnn','lstm','gru']],
  ['Training', ['backprop','bptt']]
];
const lessons = {
  neuron: {
    title:'Single Neuron', nav:'Single Neuron',
    intro:'A neuron combines several inputs into one number and decides how much signal to pass on.',
    steps:[
      ['Weigh the inputs','Each input is multiplied by a weight. A larger positive weight gives that input a stronger push.'],
      ['Add a bias','The neuron adds the weighted inputs and a starting value called the bias.'],
      ['Apply an activation','A function changes the total into the output. Here ReLU keeps positive numbers and turns negative ones into zero.']
    ],
    example:['Will you go for a walk?', 'Sunshine might encourage you to go out, while heavy rain has the opposite effect. A neuron can combine these clues with a positive weight for sunshine and a negative weight for rain.'],
    try:'Change the weights',
    q:['What does a weight control?', ['How much an input influences a neuron','The number of training examples','The order of the input data'],0,'A neuron multiplies each input by its weight before adding the results. A negative weight can reverse the effect.']
  },
  activation: {
    title:'Activation Functions', nav:'Activation Functions',
    intro:'An activation function turns a neuron’s total into its output. Curved or bent functions help a network learn complex patterns.',
    steps:[
      ['Start with a score','The input to the function is the weighted sum plus the bias. Find this number on the horizontal axis.'],
      ['Follow the curve','Move up or down to the curve. Each function has a different rule for handling the same score.'],
      ['Read the output','The height of the point is the new value sent to the next layer.']
    ],
    example:['Why add a bend?', 'Imagine drawing a boundary around a group of dots. Stacking linear layers still gives a straight boundary. With nonlinear activations, a network can combine many simple bends into a curved boundary.'],
    q:['A neuron sends −3 into ReLU. What comes out?', ['−3','0','3'],1,'ReLU replaces all negative inputs with zero. Positive inputs pass through unchanged.']
  },
  fnn: {
    title:'Feedforward Neural Network', nav:'FNN', tag:'FNN',
    intro:'In a feedforward network, information travels from input to output without looping back.',
    steps:[
      ['Receive inputs','Each input holds one feature of the example, such as the size or age of a house.'],
      ['Follow the weights','Connections give each feature a weight. All the signals travel forward to the next layer.'],
      ['Make a prediction','The output combines the signals. This simple FNN has no hidden layer. An MLP adds one or more.']
    ],
    example:['Estimating a house price','A basic model might add a contribution for each square metre, subtract a little for each year of age and add a base price. It treats each home as a fresh example.'],
    try:'Change the features',
    q:['Which property defines a feedforward network?', ['It uses exactly one layer','It keeps a memory of previous examples','Its connections contain no directed loops'],2,'A signal never returns to a layer it already passed through. An MLP is one kind of feedforward network.']
  },
  mlp: {
    title:'Multilayer Perceptron', nav:'MLP', tag:'MLP',
    intro:'An MLP passes information through hidden layers of neurons to learn complex patterns.',
    steps:[
      ['Input layer','Each input holds one feature of the fruit, like its colour, skin texture or weight.'],
      ['Hidden layer','Each neuron mixes the inputs using weights and a bias, then applies an activation function to find a pattern.'],
      ['Output layer','The network combines those patterns into a prediction, such as the chance that the fruit is an apple or an orange.']
    ],
    example:['Is it an apple or an orange?', 'Here each feature is a number from 0 to 1. The hidden neurons look for combinations of features. The output layer turns two scores into percentages using softmax.'],
    try:'Change the fruit',
    q:['What can help an MLP learn a curved decision boundary?', ['Removing all weights','Using nonlinear activations in its hidden layers','Processing the same input in reverse'],1,'Nonlinear activations let the hidden neurons combine simple clues into more complex patterns.']
  },
  rnn: {
    title:'Recurrent Neural Network', nav:'RNN', tag:'RNN',
    intro:'An RNN reads a sequence one step at a time, carrying a short summary of what it has seen so far.',
    steps:[
      ['Read “The”','At the first time step, the network combines the first word with an initial memory, often all zeros.'],
      ['Remember “cat”','The same network reads “cat” along with the previous summary. This updated summary is called the hidden state.'],
      ['Use “sat”','The third step mixes “sat” with the memory of the earlier words. The same weights are used at every step.'],
      ['Predict the next word','The last hidden state gives clues about what comes next. “On” is one possible continuation.']
    ],
    example:['Where is the loop?', 'The three boxes show the same RNN at different moments. Drawing the loop as a row is called unrolling. At each step, the output memory becomes an input to the next step.'],
    try:'Test a simple memory',
    q:['What is one time step in an RNN reading a sentence word by word?', ['Processing one word','Reading the whole sentence twice','Updating every weight after training'],0,'A time step processes one item in a sequence. This could be a word, a sound sample or a daily temperature.']
  },
  lstm: {
    title:'Long Short-Term Memory', nav:'LSTM', tag:'LSTM',
    intro:'An LSTM is a type of RNN with a separate memory called the cell state. Three gates control what it keeps, adds and shows.',
    steps:[
      ['Forget gate','This gate scales the old cell state. A value near 1 keeps most of a memory. A value near 0 lets it fade.'],
      ['Input gate','The input gate controls how much new information to add. The result becomes the updated cell state.'],
      ['Output gate','The output gate reveals part of the updated memory as the hidden state. The cell state also travels on separately.']
    ],
    example:['Remembering the subject','In “The dogs near the garden gate are barking,” the network can keep a clue that “dogs” is plural. When choosing “are” or “is,” the output gate can make that clue available.'],
    try:'Adjust the three gates',
    q:['Which LSTM gate controls how much old cell memory to keep?', ['Output gate','Input gate','Forget gate'],2,'The forget gate scales the previous cell state before new information is added.']
  },
  gru: {
    title:'Gated Recurrent Unit', nav:'GRU', tag:'GRU',
    intro:'A GRU is a type of RNN that uses two gates to update a single memory called the hidden state.',
    steps:[
      ['Reset gate','This gate controls how much of the old hidden state helps form a possible new memory.'],
      ['Candidate memory','The network combines the current input with the selected past information to create a candidate.'],
      ['Update gate','This gate blends the old hidden state with the candidate. Here, a higher value means keeping more of the old state.']
    ],
    example:['Following a change of topic','“The film was slow, but the ending was great.” When “but” appears, the model can use less of the old context to form a new candidate and change its sentiment estimate.'],
    try:'Mix old and new information',
    q:['How does a GRU carry information between time steps?', ['It keeps a separate cell state and hidden state','It passes on one hidden state','It discards all previous information'],1,'A GRU uses reset and update gates with a single hidden state. An LSTM also has a separate cell state.']
  },
  backprop: {
    title:'Backpropagation', nav:'Backpropagation',
    intro:'Backpropagation works backwards from a prediction error to find how each weight affects that error.',
    steps:[
      ['Predict','Start with an input of 2 and a weight of 1. Multiplying them gives a prediction of 2.'],
      ['Measure the error','The target is 4. Squaring the difference between 2 and 4 gives a loss of 4. Smaller loss is better.'],
      ['Find the gradient','Working backwards gives a gradient of −8 for the weight. The negative sign means a small increase in this weight will reduce the loss.'],
      ['Update the weight','An optimizer uses the gradient. With a learning rate of 0.1, it raises the weight to 1.8. The new prediction is 3.6.']
    ],
    example:['A gradient is a slope', 'Picture standing on a hill. The slope tells you which way is uphill and how steep it is. A gradient gives that information for each weight. Gradient descent takes a small step in the opposite direction.'],
    try:'Train one weight',
    q:['What does backpropagation calculate?', ['Gradients of the loss with respect to the parameters','The best possible number of layers','The order of the training examples'],0,'The gradients describe how small changes to the weights affect the loss. An optimizer uses them to adjust the weights.']
  },
  bptt: {
    title:'Backpropagation Through Time', nav:'BPTT', tag:'BPTT',
    intro:'BPTT trains a recurrent network by tracing how earlier time steps contributed to later errors.',
    steps:[
      ['Unroll the sequence','Show the same recurrent unit once for each word. Its weights are shared across all three steps.'],
      ['Calculate a loss','Compare the last prediction with the target word. In this example we measure loss only at the end.'],
      ['Trace the error back','Gradients travel backwards through the hidden states. The final prediction can depend on the very first word.'],
      ['Combine the gradients','Add the contributions from each use of the shared weight. The optimizer can then update that weight once.']
    ],
    example:['Why can long sequences be hard?', 'A gradient may be multiplied many times as it moves back. Repeated small factors can make it vanish. Repeated large factors can make it explode. LSTMs and GRUs help preserve information, and gradient clipping limits very large updates.'],
    try:'Send a gradient backwards',
    q:['Why are gradient contributions added across time steps?', ['Each step has a different training goal','The first word has no hidden state','Each step uses the same recurrent weights'],2,'Changing a shared weight affects every step where it was used. BPTT adds the contributions to capture its total effect.']
  }
};
const ids = groups.flatMap(group => group[1]);
const terms = {
  'Activation function':'A rule that changes a neuron’s total into the value sent to the next layer. ReLU and sigmoid are two examples.',
  'Backpropagation':'A way to work backwards through a network to find how each weight affects the loss.',
  'Bias':'A number added to the weighted inputs. It shifts the starting point of a neuron.',
  'Candidate memory':'A proposed memory update made from the current input and information from earlier steps.',
  'Cell state':'The memory passed between LSTM steps. The forget and input gates control how it changes.',
  'Epoch':'One complete pass through the training data.',
  'Feature':'One piece of information about an example, such as a fruit’s weight.',
  'Feedforward network (FNN)':'A network in which signals travel forward without loops.',
  'Forward pass':'Using the current weights to move from inputs to a prediction.',
  'Gated recurrent unit (GRU)':'A recurrent unit with a reset gate and an update gate. It carries one hidden state.',
  'Gate':'A learned control that lets through a fraction of a signal. It acts a little like a volume knob.',
  'Gradient':'A set of slopes that tells you how a small change to each parameter would change the loss.',
  'Hidden layer':'A layer between the inputs and outputs. It learns useful combinations of features.',
  'Hidden state':'The summary a recurrent network carries from one time step to the next.',
  'Learning rate':'The step size used by an optimizer when adjusting weights.',
  'Long short-term memory (LSTM)':'A recurrent unit with a separate cell state and gates that control how information flows.',
  'Loss':'A number that measures how far a prediction is from the desired result. Training aims to lower it.',
  'Multilayer perceptron (MLP)':'A fully connected feedforward network that uses one or more hidden layers.',
  'Neuron':'A small unit that combines inputs using weights and a bias, then applies an activation function.',
  'Optimizer':'The rule that uses gradients to change the model’s parameters during training.',
  'Parameter':'A value learned during training, such as a weight or bias.',
  'Recurrent neural network (RNN)':'A network that carries a hidden state from one step in a sequence to the next.',
  'ReLU':'Short for rectified linear unit. It replaces negative inputs with zero and leaves positive inputs unchanged.',
  'Sequence':'A series where order matters, such as words in a sentence.',
  'Softmax':'A function that turns a group of scores into positive shares that add up to 1.',
  'Time step':'One position in a sequence. If you read one word at a time, each word takes one time step.',
  'Unrolling':'Drawing the same recurrent unit once for every time step to show how information moves.',
  'Weight':'A number that scales an input. Its size affects the strength of the connection and its sign affects the direction of the change.'
};
