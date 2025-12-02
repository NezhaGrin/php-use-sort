// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "php-use-sort" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('php-use-sort.sortUseStatements', () => {
		const editor = vscode.window.activeTextEditor;
		if (!editor) {
			vscode.window.showWarningMessage('No active editor found');
			return;
		}

		const document = editor.document;
		if (document.languageId !== 'php') {
			vscode.window.showWarningMessage('This command only works with PHP files');
			return;
		}

		const text = document.getText();
		const sortedText = sortUseStatements(text);

		if (sortedText === text) {
			vscode.window.showInformationMessage('No use statements found or already sorted');
			return;
		}

		// Replace the entire document
		const edit = new vscode.WorkspaceEdit();
		const fullRange = new vscode.Range(
			document.positionAt(0),
			document.positionAt(text.length)
		);
		edit.replace(document.uri, fullRange, sortedText);

		vscode.workspace.applyEdit(edit).then(success => {
			if (success) {
				vscode.window.showInformationMessage('PHP use statements sorted by length');
			} else {
				vscode.window.showErrorMessage('Failed to sort use statements');
			}
		});
	});

	context.subscriptions.push(disposable);
}

/**
 * Sort PHP use statements by character length
 * @param text The PHP file content
 * @returns The sorted PHP file content
 */
function sortUseStatements(text: string): string {
	// Match use statements (including use function, use const, etc.)
	// Pattern matches: use [namespace\class [as alias]]; or use [namespace\class [as alias]] { ... }
	const useStatementRegex = /^(\s*)(use\s+(?:function\s+|const\s+)?[^;{]+(?:;|\{[^}]*\}))$/gm;
	
	const lines = text.split('\n');
	const useStatements: Array<{ line: number; indent: string; statement: string; fullLine: string }> = [];
	const useStatementIndices: number[] = [];

	// Find all use statements
	for (let i = 0; i < lines.length; i++) {
		const line = lines[i];
		const match = line.match(/^(\s*)(use\s+(?:function\s+|const\s+)?[^;{]+(?:;|\{[^}]*\}))$/);
		if (match) {
			const indent = match[1];
			const statement = match[2].trim();
			useStatements.push({
				line: i,
				indent: indent,
				statement: statement,
				fullLine: line
			});
			useStatementIndices.push(i);
		}
	}

	if (useStatements.length === 0) {
		return text;
	}

	// Group consecutive use statements (separated by empty lines or non-use statements)
	const groups: Array<Array<{ line: number; indent: string; statement: string; fullLine: string }>> = [];
	let currentGroup: Array<{ line: number; indent: string; statement: string; fullLine: string }> = [];
	let lastUseLine = -2;

	for (const useStmt of useStatements) {
		// If there's a gap (more than 1 line difference), start a new group
		if (useStmt.line - lastUseLine > 1) {
			if (currentGroup.length > 0) {
				groups.push(currentGroup);
			}
			currentGroup = [useStmt];
		} else {
			currentGroup.push(useStmt);
		}
		lastUseLine = useStmt.line;
	}
	if (currentGroup.length > 0) {
		groups.push(currentGroup);
	}

	// Sort each group by character length
	const sortedLines = [...lines];
	for (const group of groups) {
		// Sort by the full line length (including indent)
		const sortedGroup = [...group].sort((a, b) => a.fullLine.length - b.fullLine.length);

		// Get the original line numbers for this group
		const originalLineNumbers = group.map(g => g.line).sort((a, b) => a - b);

		// Replace the lines in the document with sorted statements
		// Use the original line numbers but with sorted content
		for (let i = 0; i < sortedGroup.length; i++) {
			const originalLineNumber = originalLineNumbers[i];
			const sortedStmt = sortedGroup[i];
			// Use the indent from the first statement in the group for consistency
			const indent = group[0].indent;
			sortedLines[originalLineNumber] = indent + sortedStmt.statement;
		}
	}

	return sortedLines.join('\n');
}

// This method is called when your extension is deactivated
export function deactivate() {}
