var CVImport = (() => {
    const MAX_IMPORT_ITEMS = 20;

    function normalizeHeading(line) {
        return line
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/^[\s•\-*–—#>]+/, '')
            .replace(/[:.\-–—_\s]+$/, '')
            .replace(/\s+/g, ' ')
            .trim();
    }

    const SECTION_MAP = new Map([
        ['resumo', 'summary'],
        ['resumo profissional', 'summary'],
        ['perfil', 'summary'],
        ['perfil profissional', 'summary'],
        ['perfil profesional', 'summary'],
        ['sobre', 'summary'],
        ['sobre mim', 'summary'],
        ['sobre mi', 'summary'],
        ['objetivo', 'summary'],
        ['objetivo profissional', 'summary'],
        ['objetivo profesional', 'summary'],
        ['summary', 'summary'],
        ['professional summary', 'summary'],
        ['profile', 'summary'],
        ['professional profile', 'summary'],
        ['about', 'summary'],
        ['about me', 'summary'],
        ['career objective', 'summary'],

        ['competencias', 'skills'],
        ['competencias tecnicas', 'skills'],
        ['competencias principais', 'skills'],
        ['competencias profissionais', 'skills'],
        ['competencias clave', 'skills'],
        ['habilidades', 'skills'],
        ['habilidades tecnicas', 'skills'],
        ['aptidoes', 'skills'],
        ['conhecimentos', 'skills'],
        ['conhecimentos tecnicos', 'skills'],
        ['tecnologias', 'skills'],
        ['skills', 'skills'],
        ['core skills', 'skills'],
        ['key skills', 'skills'],
        ['technical skills', 'skills'],
        ['competencies', 'skills'],
        ['core competencies', 'skills'],
        ['idiomas', 'languages'],
        ['linguas', 'languages'],
        ['languages', 'languages'],

        ['experiencia', 'experience'],
        ['experiencia profissional', 'experience'],
        ['experiencia laboral', 'experience'],
        ['experiencia de trabalho', 'experience'],
        ['experiencias', 'experience'],
        ['experiencias profissionais', 'experience'],
        ['historico profissional', 'experience'],
        ['percurso profissional', 'experience'],
        ['trayectoria profesional', 'experience'],
        ['experience', 'experience'],
        ['work experience', 'experience'],
        ['professional experience', 'experience'],
        ['employment', 'experience'],
        ['employment history', 'experience'],
        ['career history', 'experience'],

        ['educacao', 'education'],
        ['educacao e estudos', 'education'],
        ['educacao e formacao', 'education'],
        ['formacao', 'education'],
        ['formacao academica', 'education'],
        ['formacao e educacao', 'education'],
        ['formacion', 'education'],
        ['formacion academica', 'education'],
        ['educacion', 'education'],
        ['estudos', 'education'],
        ['estudios', 'education'],
        ['habilitacoes', 'education'],
        ['habilitacoes academicas', 'education'],
        ['education', 'education'],
        ['academic background', 'education'],
        ['qualifications', 'education'],
        ['studies', 'education'],
        ['certificacoes', 'certifications'],
        ['certificaciones', 'certifications'],
        ['certifications', 'certifications'],
        ['cursos', 'certifications']
    ]);

    const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
    const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?)(?:\d[\s.-]?){5,10}\d/;
    const MONTH_TOKEN = '(?:jan(?:eiro|uary)?|fev(?:ereiro)?|feb(?:rero|ruary)?|mar(?:co|ço|ch)?|abr(?:il)?|apr(?:il)?|mai(?:o)?|may(?:o)?|jun(?:ho|io|e)?|jul(?:ho|io|y)?|ago(?:sto)?|aug(?:ust)?|set(?:embro)?|sep(?:t(?:ember|iembre)?)?|out(?:ubro)?|oct(?:ubre|ober)?|nov(?:embro|iembre|ember)?|dez(?:embro)?|dec(?:ember)?|dic(?:iembre)?)';
    const DATE_POINT = `(?:${MONTH_TOKEN}[.\\s/-]+(?:19|20)\\d{2}|\\d{1,2}\\/(?:19|20)\\d{2}|(?:19|20)\\d{2})`;
    const DATE_END = `(?:${DATE_POINT}|atual(?:mente)?|actual(?:mente)?|present(?:e)?|current|now|hoje|hoy)`;
    const DATE_RANGE_REGEX = new RegExp(`(${DATE_POINT}\\s*(?:[-–—]|\\ba\\b|\\bto\\b|\\baté\\b|\\bate\\b|\\bhasta\\b)\\s*${DATE_END})`, 'i');
    const SINGLE_YEAR_TAB_REGEX = /\t+\s*((?:19|20)\d{2}(?:\s*[-–—]\s*(?:(?:19|20)\d{2}|atual|presente?|current))?)\s*$/i;

    function detectSectionHeading(line) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.length > 60) return null;
        const norm = normalizeHeading(trimmed);
        if (SECTION_MAP.has(norm)) return SECTION_MAP.get(norm);
        return null;
    }

    function countDigits(str) {
        return (str.match(/\d/g) || []).length;
    }

    function parseHeader(lines) {
        const header = { nome: '', cargo: '', morada: '', email: '', telefone: '' };
        const freeLines = [];

        for (const raw of lines) {
            const line = raw.trim();
            if (!line) continue;

            const addressLabel = line.match(/^(?:morada|endere[çc]o|direcci[óo]n|address|localiza[çc][ãa]o|location)\s*:\s*(.+)$/i);
            if (addressLabel) {
                if (!header.morada) header.morada = addressLabel[1].trim();
                continue;
            }
            const emailLabel = line.match(/^(?:e-?mail|correo(?:\s+electr[óo]nico)?)\s*:\s*(.+)$/i);
            if (emailLabel) {
                if (!header.email) header.email = emailLabel[1].trim();
                continue;
            }
            const phoneLabel = line.match(/^(?:telem[óo]vel|telefone|tel[ée]fono|phone|tel|celular|m[óo]vil|mobile)\s*:\s*(.+)$/i);
            if (phoneLabel) {
                if (!header.telefone) header.telefone = phoneLabel[1].trim();
                continue;
            }

            // Pipe/bullet-separated contact line, e.g. "email@x.com | +351 912 345 678 | Lisboa"
            const parts = line.split(/\s*[|•·]\s*/).map(p => p.trim()).filter(Boolean);
            let hadContact = false;
            const remainingParts = [];
            for (const part of parts) {
                const emailMatch = part.match(EMAIL_REGEX);
                if (emailMatch && !header.email) {
                    header.email = emailMatch[0];
                    hadContact = true;
                    const rest = part.replace(emailMatch[0], '').replace(/^(?:e-?mail|correo)\s*:?\s*/i, '').trim();
                    if (rest) remainingParts.push(rest);
                    continue;
                }
                const phoneMatch = part.match(PHONE_REGEX);
                if (phoneMatch && countDigits(phoneMatch[0]) >= 8 && !DATE_RANGE_REGEX.test(part) && !header.telefone) {
                    header.telefone = phoneMatch[0].trim();
                    hadContact = true;
                    const rest = part.replace(phoneMatch[0], '').replace(/^(?:telem[óo]vel|telefone|tel[ée]fono|phone|tel|celular)\s*:?\s*/i, '').trim();
                    if (rest) remainingParts.push(rest);
                    continue;
                }
                remainingParts.push(part);
            }

            if (hadContact) {
                for (const part of remainingParts) {
                    if (!header.morada && !/^https?:\/\//i.test(part) && !/^www\./i.test(part) && part.length <= 80) {
                        header.morada = part;
                    }
                }
                continue;
            }

            freeLines.push(line);
        }

        if (freeLines.length >= 1) header.nome = freeLines[0];
        if (freeLines.length >= 2 && freeLines[1].length <= 120) {
            header.cargo = freeLines[1];
        }
        return { header, extraSummaryLines: freeLines.length >= 2 && freeLines[1].length > 120 ? freeLines.slice(1) : freeLines.slice(2) };
    }

    function parseSkills(lines) {
        const nonEmpty = lines.map(l => l.trim()).filter(Boolean);
        if (!nonEmpty.length) return [];
        const items = [];
        const splitInline = nonEmpty.length <= 3 && nonEmpty.some(l => (l.match(/[,;|]/g) || []).length >= 2);
        for (const line of nonEmpty) {
            if (splitInline && !line.includes(':')) {
                for (const piece of line.split(/\s*[,;|]\s*/)) {
                    const cleaned = piece.replace(/^[•\-*–—]\s*/, '').trim();
                    if (cleaned) items.push(cleaned);
                }
            } else {
                const cleaned = line.trim();
                if (cleaned) items.push(cleaned);
            }
        }
        return items.slice(0, MAX_IMPORT_ITEMS);
    }

    function isBulletLine(line) {
        return /^[•\-*–—▪◦‣]\s+/.test(line);
    }

    function splitTitleAndDate(line) {
        const tabMatch = line.match(SINGLE_YEAR_TAB_REGEX);
        if (tabMatch) {
            const cargo = line.slice(0, tabMatch.index).trim();
            return { cargo, data: tabMatch[1].trim() };
        }
        const dateMatch = line.match(DATE_RANGE_REGEX);
        if (dateMatch) {
            const data = dateMatch[1].trim();
            const before = line.slice(0, dateMatch.index).replace(/[\s|—–\-(,]+$/, '').trim();
            const after = line.slice(dateMatch.index + dateMatch[0].length).replace(/^[\s|—–\-),]+/, '').trim();
            return { cargo: before || after, data, trailing: before ? after : '' };
        }
        return { cargo: line.trim(), data: '', trailing: '' };
    }

    function parseExperienceBlock(blockLines) {
        const lines = blockLines.map(l => l.trim()).filter(Boolean);
        if (!lines.length) return null;
        const entry = { cargo: '', data: '', empresa: '', detalhes: '' };
        let idx = 0;

        const first = splitTitleAndDate(lines[0]);
        entry.cargo = first.cargo;
        entry.data = first.data;
        if (first.trailing && !entry.empresa) entry.empresa = first.trailing;
        idx = 1;

        if (idx < lines.length && !entry.data) {
            const secondDate = lines[idx].match(DATE_RANGE_REGEX);
            if (secondDate && lines[idx].replace(secondDate[0], '').replace(/[\s|—–\-(),]+/g, '').length < 30) {
                const rest = lines[idx].replace(secondDate[0], '').replace(/^[\s|—–\-(),]+|[\s|—–\-(),]+$/g, '').trim();
                entry.data = secondDate[1].trim();
                if (rest && !entry.empresa) entry.empresa = rest;
                idx++;
            }
        }

        if (idx < lines.length && !entry.empresa && !isBulletLine(lines[idx]) && lines[idx].length <= 120) {
            const compLine = lines[idx];
            const compDate = compLine.match(DATE_RANGE_REGEX);
            if (compDate && !entry.data) {
                entry.data = compDate[1].trim();
                entry.empresa = compLine.replace(compDate[0], '').replace(/^[\s|—–\-(),]+|[\s|—–\-(),]+$/g, '').trim();
            } else {
                entry.empresa = compLine;
            }
            idx++;
        }

        if (idx < lines.length && !entry.data) {
            const dateOnly = lines[idx].match(DATE_RANGE_REGEX);
            if (dateOnly && lines[idx].replace(dateOnly[0], '').trim().length === 0) {
                entry.data = dateOnly[1].trim();
                idx++;
            }
        }

        if (idx < lines.length) {
            entry.detalhes = lines.slice(idx).join('\n');
        }
        return entry;
    }

    function parseExperiences(lines) {
        const rawBlocks = [];
        let current = [];
        for (const raw of lines) {
            const trimmed = raw.trim();
            if (!trimmed) {
                if (current.length) {
                    rawBlocks.push(current);
                    current = [];
                }
                continue;
            }
            const startsNewDatedItem = current.length >= 2 &&
                !isBulletLine(trimmed) &&
                (DATE_RANGE_REGEX.test(trimmed) || SINGLE_YEAR_TAB_REGEX.test(raw)) &&
                current.some(l => isBulletLine(l) || l.length > 60);
            if (startsNewDatedItem) {
                rawBlocks.push(current);
                current = [raw];
            } else {
                current.push(raw);
            }
        }
        if (current.length) rawBlocks.push(current);

        // If mammoth extracted blank lines between every paragraph, re-group standalone bullets/company lines with previous block
        const merged = [];
        for (const block of rawBlocks) {
            if (merged.length && block.length === 1) {
                const single = block[0].trim();
                const prev = merged[merged.length - 1];
                const prevHasDetails = prev.some(l => isBulletLine(l.trim()));
                const isNewHeader = DATE_RANGE_REGEX.test(single) || SINGLE_YEAR_TAB_REGEX.test(block[0]);
                if (isBulletLine(single)) {
                    prev.push(block[0]);
                    continue;
                }
                if (!isNewHeader && !prevHasDetails && prev.length === 1 && (DATE_RANGE_REGEX.test(prev[0]) || SINGLE_YEAR_TAB_REGEX.test(prev[0]))) {
                    prev.push(block[0]);
                    continue;
                }
                if (!isNewHeader && prev.length === 2 && !prevHasDetails && single.length > 40) {
                    prev.push(block[0]);
                    continue;
                }
            }
            merged.push(block);
        }

        return merged
            .map(parseExperienceBlock)
            .filter(item => item && (item.cargo || item.data || item.empresa || item.detalhes))
            .slice(0, MAX_IMPORT_ITEMS);
    }

    function parseEducation(lines) {
        const blocks = [];
        let current = [];
        for (const raw of lines) {
            const trimmed = raw.trim();
            if (!trimmed) {
                if (current.length) {
                    blocks.push(current.join(' — '));
                    current = [];
                }
                continue;
            }
            const cleaned = trimmed.replace(/^[•\-*–—]\s*/, '').trim();
            if (cleaned) current.push(cleaned);
        }
        if (current.length) blocks.push(current.join(' — '));

        // If everything landed in a single block with multiple lines and no blank lines, keep each line as its own entry
        if (blocks.length === 1) {
            const nonEmpty = lines.map(l => l.trim().replace(/^[•\-*–—]\s*/, '').trim()).filter(Boolean);
            if (nonEmpty.length > 1) return nonEmpty.slice(0, MAX_IMPORT_ITEMS);
        }
        return blocks.slice(0, MAX_IMPORT_ITEMS);
    }

    function analisarTextoCV(rawText) {
        if (typeof rawText !== 'string' || !rawText.trim()) {
            throw new Error('O ficheiro não contém texto legível.');
        }
        const normalized = rawText.replace(/\r\n?/g, '\n');
        const allLines = normalized.split('\n');

        const buckets = {
            header: [],
            summary: [],
            skills: [],
            languages: [],
            experience: [],
            education: [],
            certifications: []
        };
        let currentSection = 'header';
        const detectedSections = new Set();

        for (const line of allLines) {
            const detected = detectSectionHeading(line);
            if (detected) {
                currentSection = detected;
                detectedSections.add(detected);
                continue;
            }
            buckets[currentSection].push(line);
        }

        const { header, extraSummaryLines } = parseHeader(buckets.header);
        if (header.nome || header.cargo || header.email || header.telefone || header.morada) {
            detectedSections.add('header');
        }

        const summaryLines = buckets.summary.map(l => l.trim()).filter(Boolean);
        const resumo = (summaryLines.length ? summaryLines : extraSummaryLines).join('\n').trim();
        if (resumo) detectedSections.add('summary');

        const skills = parseSkills(buckets.skills);
        const languages = parseSkills(buckets.languages);
        const competencias = [...skills, ...languages].slice(0, MAX_IMPORT_ITEMS);
        if (competencias.length) detectedSections.add('skills');

        const experiencias = parseExperiences(buckets.experience);
        if (experiencias.length) detectedSections.add('experience');

        const eduMain = parseEducation(buckets.education);
        const certs = parseEducation(buckets.certifications);
        const educacao = [...eduMain, ...certs].slice(0, MAX_IMPORT_ITEMS);
        if (educacao.length) detectedSections.add('education');

        // Fallback if no known sections were detected at all: put entire text in summary
        if (!resumo && !competencias.length && !experiencias.length && !educacao.length && !header.nome) {
            throw new Error('Não foi possível identificar secções de currículo neste ficheiro.');
        }

        return {
            nome: header.nome,
            cargo: header.cargo,
            morada: header.morada,
            email: header.email,
            telefone: header.telefone,
            resumo,
            competencias,
            experiencias,
            educacao,
            detectedSections: [...detectedSections]
        };
    }

    function montarCamposImportados(parsed) {
        const skillCount = Math.max(1, Math.min(MAX_IMPORT_ITEMS, parsed.competencias.length || 1));
        const expCount = Math.max(1, Math.min(MAX_IMPORT_ITEMS, parsed.experiencias.length || 1));
        const eduCount = Math.max(1, Math.min(MAX_IMPORT_ITEMS, parsed.educacao.length || 1));
        const campos = {
            nome: parsed.nome || '',
            cargo: parsed.cargo || '',
            morada: parsed.morada || '',
            email: parsed.email || '',
            telefone: parsed.telefone || '',
            resumo: parsed.resumo || ''
        };
        for (let i = 1; i <= skillCount; i++) {
            campos[`competencia${i}`] = parsed.competencias[i - 1] || '';
        }
        for (let i = 1; i <= expCount; i++) {
            const exp = parsed.experiencias[i - 1] || {};
            campos[`experiencia${i}Cargo`] = exp.cargo || '';
            campos[`experiencia${i}Data`] = exp.data || '';
            campos[`experiencia${i}Empresa`] = exp.empresa || '';
            campos[`experiencia${i}Detalhes`] = exp.detalhes || '';
        }
        for (let i = 1; i <= eduCount; i++) {
            campos[`educacao${i}`] = parsed.educacao[i - 1] || '';
        }
        return { campos, counts: { skills: skillCount, experiences: expCount, education: eduCount } };
    }

    return {
        analisarTextoCV,
        montarCamposImportados
    };
})();
