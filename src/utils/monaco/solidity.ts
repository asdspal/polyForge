import * as monaco from 'monaco-editor'; // eslint-disable-line @typescript-eslint/consistent-type-imports

// Define Solidity language configuration
export const solidityLanguageConfiguration: monaco.languages.LanguageConfiguration = {
 // Comments
  comments: {
    lineComment: '//',
    blockComment: ['/*', '*/'],
  },
  // Brackets
 brackets: [
    ['{', '}'],
    ['[', ']'],
    ['(', ')'],
  ],
 // Auto closing pairs
 autoClosingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"', notIn: ['string'] },
    { open: "'", close: "'", notIn: ['string', 'comment'] },
    { open: '/*', close: '*/', notIn: ['string'] },
  ],
  // Surrounding pairs
  surroundingPairs: [
    { open: '{', close: '}' },
    { open: '[', close: ']' },
    { open: '(', close: ')' },
    { open: '"', close: '"' },
    { open: "'", close: "'" },
  ],
 // Folding rules
 folding: {
    markers: {
      start: new RegExp('^\\s*\\/\\*\\s*#region\\b\\s*(.*?)\\*\\/'),
      end: new RegExp('^\\s*\\/\\*\\s*#endregion\\b.*\\*\\/'),
    },
  },
};

// Define Solidity keywords and tokens
export const solidityTokensProvider: monaco.languages.IMonarchLanguage = {
  // Set defaultToken to invalid to see what you do not tokenize yet
  defaultToken: 'invalid',

  keywords: [
      // Solidity keywords
      'pragma', 'solidity',
      'contract', 'library', 'interface',
      'import',
      'as',
      'using',
      'struct', 'enum', 'event', 'function', 'modifier',
      'constructor', 'receive', 'fallback',
      'public', 'private', 'internal', 'external',
      'pure', 'view', 'payable', 'constant', 'immutable',
      'virtual', 'override',
      'mapping',
      'if', 'else', 'for', 'while', 'do',
      'break', 'continue', 'return', 'try', 'catch',
      'true', 'false',
      'this', 'super', 'selfdestruct',
      'new', 'delete',
      'emit',
      'require', 'assert', 'revert',
      'block', 'msg', 'tx', 'abi',
      'wei', 'szabo', 'finney', 'ether',
      'seconds', 'minutes', 'hours', 'days', 'weeks', 'years',
      'calldata', 'memory', 'storage',
      'indexed', 'anonymous',
      'abstract', 'dynamic', 'error', 'unchecked',
      'assembly', 'let', 'switch', 'case', 'default', 'global',
      'is'
    ],
  
    // Built-in functions
    builtInFunctions: [
      'addmod', 'mulmod', 'keccak256', 'sha256', 'ripemd160', 'ecrecover',
      'gasleft', 'blockhash', 'address', 'balance', 'transfer', 'send',
      'call', 'delegatecall', 'staticcall', 'callcode', 'create', 'create2',
      'log0', 'log1', 'log2', 'log3', 'log4'
    ],
  
    // Global variables
    globalVariables: [
      'block', 'coinbase', 'difficulty', 'gaslimit', 'number', 'timestamp',
      'msg', 'data', 'sender', 'sig', 'value',
      'tx', 'gasprice', 'origin'
    ],

  typeKeywords: [
    'address', 'bool', 'string', 'bytes', 'byte',
    'int', 'uint', 'int8', 'int16', 'int32', 'int64', 'int128', 'int256',
    'uint8', 'uint16', 'uint32', 'uint64', 'uint128', 'uint256',
    'bytes1', 'bytes2', 'bytes3', 'bytes4', 'bytes5', 'bytes6', 'bytes7', 'bytes8',
    'bytes9', 'bytes10', 'bytes11', 'bytes12', 'bytes13', 'bytes14', 'bytes15', 'bytes16',
    'bytes17', 'bytes18', 'bytes19', 'bytes20', 'bytes21', 'bytes22', 'bytes23', 'bytes24',
    'bytes25', 'bytes26', 'bytes27', 'bytes28', 'bytes29', 'bytes30', 'bytes31', 'bytes32'
  ],

  operators: [
    '=', '>', '<', '!', '~', '?', ':',
    '==', '<=', '>=', '!=', '&&', '||', '++', '--',
    '+', '-', '*', '/', '%', '**', '+=', '-=', '*=', '/=', '%=',
    '&', '|', '^', '<<', '>>', '>>>', '&=', '|=', '^=', '<<=', '>>>='
  ],

  // we include these common regular expressions
  symbols: /[=><!~?:&|+\-*/^%]+/,

  // C# style strings
  escapes: /\\(?:[abfnrtv\\"']|x[0-9A-Fa-f]{1,4}|u[0-9A-Fa-f]{4}|U[0-9A-Fa-f]{8})/,

 // The main tokenizer for our languages
    tokenizer: {
      root: [
        // identifiers and keywords
        [/[a-zA-Z_$][\w$]*/, {
          cases: {
            '@keywords': { token: 'keyword' },
            '@typeKeywords': { token: 'type' },
            '@builtInFunctions': { token: 'function' },
            '@globalVariables': { token: 'variable.predefined' },
            '@default': 'identifier'
          }
        }],

        // whitespace
        { include: '@whitespace' },

        // delimiters and operators
        [/[{}()[\]]/, '@brackets'],
        [/[<>](?!@symbols)/, '@brackets'],
        [/@symbols/, {
          cases: {
            '@operators': 'operator',
            '@default': ''
          }
        }],

        // numbers
        [/\d*\.\d+([eE][-+]?\d+)?/, 'number.float'],
        [/0[xX][0-9a-fA-F]+/, 'number.hex'],
        [/(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?/, 'number'],

        // delimiter: after number because of .\d floats
        [/[;,.]/, 'delimiter'],

        // strings
        [/"([^"\\]|\\.)*$/, 'string.invalid'],  // non-teminated string
        [/"/, 'string', '@string_double'],

        [/'([^'\\]|\\.)*$/, 'string.invalid'],  // non-teminated string
        [/'/, 'string', '@string_single'],
      ],

      comment: [
        [/[^/*]+/, 'comment'],
        [/\*\//, 'comment', '@pop'],
        [/[*/]/, 'comment']
      ],

      string_double: [
        [/[^\\"]+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/\\./, 'string.escape.invalid'],
        [/"/, 'string', '@pop']
      ],

      string_single: [
        [/[^\\']+/, 'string'],
        [/@escapes/, 'string.escape'],
        [/\\./, 'string.escape.invalid'],
        [/'/, 'string', '@pop']
      ],

      whitespace: [
        [/[ \t\r\n]+/, 'white'],
        [/\/\*/, 'comment', '@comment'],
        [/\/\/.*$/, 'comment'],
      ],
    }
};

// Register auto-completion provider
export const registerSolidityCompletions = (monacoInstance: typeof monaco) => {
  monacoInstance.languages.registerCompletionItemProvider('solidity', {
    triggerCharacters: ['.', ':', '('],
    provideCompletionItems: (model, position) => {
      // Get the current word being typed
      const word = model.getWordUntilPosition(position);
      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn
      };

      const suggestions: monaco.languages.CompletionItem[] = [
        {
          label: 'contract',
          kind: monacoInstance.languages.CompletionItemKind.Class,
          insertText: 'contract ${1:ContractName} {\n\t$0\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a new contract',
          range: range
        },
        {
          label: 'library',
          kind: monacoInstance.languages.CompletionItemKind.Class,
          insertText: 'library ${1:LibraryName} {\n\t$0\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a new library',
          range: range
        },
        {
          label: 'interface',
          kind: monacoInstance.languages.CompletionItemKind.Interface,
          insertText: 'interface I${1:InterfaceName} {\n\t$0\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a new interface',
          range: range
        },
        {
          label: 'function',
          kind: monacoInstance.languages.CompletionItemKind.Function,
          insertText: 'function ${1:funcName}(${2:arguments}) public ${3:returns (${4:type})} {\n\t$0\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a new function',
          range: range
        },
        {
          label: 'modifier',
          kind: monacoInstance.languages.CompletionItemKind.Function,
          insertText: 'modifier ${1:name}() {\n\t_${0};\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a new modifier',
          range: range
        },
        {
          label: 'mapping',
          kind: monacoInstance.languages.CompletionItemKind.Property,
          insertText: 'mapping(${1:type} => ${2:type}) public ${3:name};',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a mapping',
          range: range
        },
        {
          label: 'constructor',
          kind: monacoInstance.languages.CompletionItemKind.Constructor,
          insertText: 'constructor(${1:arguments}) {\n\t$0\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a constructor',
          range: range
        },
        {
          label: 'pragma solidity',
          kind: monacoInstance.languages.CompletionItemKind.Keyword,
          insertText: 'pragma solidity ^0.8.20;',
          documentation: 'Define solidity version',
          range: range
        },
        {
          label: 'require',
          kind: monacoInstance.languages.CompletionItemKind.Function,
          insertText: 'require(${1:condition}, "${2:message}");',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Add a require statement',
          range: range
        },
        {
          label: 'struct',
          kind: monacoInstance.languages.CompletionItemKind.Struct,
          insertText: 'struct ${1:StructName} {\n\t${2:type} ${3:fieldName};\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define a struct',
          range: range
        },
        {
          label: 'event',
          kind: monacoInstance.languages.CompletionItemKind.Event,
          insertText: 'event ${1:EventName}(${2:types} ${3:name});',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define an event',
          range: range
        },
        {
          label: 'enum',
          kind: monacoInstance.languages.CompletionItemKind.Enum,
          insertText: 'enum ${1:EnumName} {\n\t${2:Value1},\n\t${3:Value2}\n}',
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Define an enum',
          range: range
        },
        {
          label: 'ERC20 Token',
          kind: monacoInstance.languages.CompletionItemKind.Module,
          insertText: [
            '// SPDX-License-Identifier: MIT',
            'pragma solidity ^0.8.20;',
            '',
            'import "@openzeppelin/contracts/token/ERC20/ERC20.sol";',
            '',
            'contract ${1:TokenName} is ERC20 {',
            '\tconstructor(string memory name, string memory symbol) ERC20(name, symbol) {',
            '\t\t_mint(msg.sender, ${2:10000} * 10 ** decimals());',
            '\t}',
            '}'
          ].join('\n'),
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Create a basic ERC20 token',
          range: range
        },
        {
          label: 'NFT Contract',
          kind: monacoInstance.languages.CompletionItemKind.Module,
          insertText: [
            '// SPDX-License-Identifier: MIT',
            'pragma solidity ^0.8.20;',
            '',
            'import "@openzeppelin/contracts/token/ERC721/ERC721.sol";',
            'import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";',
            'import "@openzeppelin/contracts/access/Ownable.sol";',
            '',
            'contract ${1:NFTName} is ERC721, ERC721URIStorage, Ownable {',
            '\tconstructor(address initialOwner) ERC721("${1:NFTName}", "${2:SYMBOL}") Ownable(initialOwner) {}',
            '',
            '\tfunction safeMint(address to, uint256 tokenId, string memory uri) public onlyOwner {',
            '\t\t_safeMint(to, tokenId);',
            '\t\t_setTokenURI(tokenId, uri);',
            '\t}',
            '',
            '\tfunction _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {',
            '\t\tsuper._burn(tokenId);',
            '\t}',
            '',
            '\tfunction tokenURI(uint256 tokenId) public view override(ERC721, ERC721URIStorage) returns (string memory) {',
            '\t\treturn super.tokenURI(tokenId);',
            '\t}',
            '',
            '\tfunction supportsInterface(bytes4 interfaceId) public view override(ERC721, ERC721URIStorage) returns (bool) {',
            '\t\treturn super.supportsInterface(interfaceId);',
            '\t}',
            '}'
          ].join('\n'),
          insertTextRules: monacoInstance.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: 'Create a basic NFT contract',
          range: range
        }
      ];

      return {
        suggestions: suggestions
      };
    }
  });
};

// Main function to register Solidity language
export const registerSolidityLanguage = (monacoInstance: typeof monaco) => {
  // Register the language
 monacoInstance.languages.register({ id: 'solidity' });

  // Set the tokens provider
  monacoInstance.languages.setMonarchTokensProvider('solidity', solidityTokensProvider);

  // Set the language configuration
  monacoInstance.languages.setLanguageConfiguration('solidity', solidityLanguageConfiguration);

  // Register auto-completion provider
 registerSolidityCompletions(monacoInstance);
};