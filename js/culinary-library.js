// Reading links only. Original summaries; no book contents copied.
(function(){
 const books=[
 ['Le guide culinaire','Auguste Escoffier','FR','Gastronomie','https://fr.wikisource.org/wiki/Le_guide_culinaire'],
 ['Le Livre de Pâtisserie','Jules Gouffé','FR','Pâtisserie','https://fr.wikisource.org/wiki/Le_Livre_de_P%C3%A2tisserie'],
 ['A Guide to Modern Cookery','Auguste Escoffier','EN','Gastronomie','https://www.gutenberg.org/ebooks/71395'],
 ['Boston Cooking-School Cook Book','Fannie Farmer','EN','Techniques','https://www.gutenberg.org/ebooks/65061'],
 ['The Italian Cook Book','Maria Gentile','EN','Cuisine italienne','https://www.gutenberg.org/ebooks/24407'],
 ['Cassell’s Vegetarian Cookery','A. G. Payne','EN','Végétal','https://www.gutenberg.org/ebooks/14594'],
 ['Allinson’s Cookery Book','T. R. Allinson','EN','Végétal','https://www.gutenberg.org/ebooks/13887'],
 ['Practical Vegetarian Cookery','Kate Buffington Davis et Constance Wachtmeister','EN','Végétal','https://www.gutenberg.org/ebooks/69812'],
 ['The Kitchen Garden and the Cook','Cecilia M. de C. Pearse','EN','Légumes','https://www.gutenberg.org/ebooks/78799']
 ];
 markup('screen-ia',`<section class="food-panel" id="bookLibrary"><h2>Bibliothèque culinaire ouverte</h2><p>Ouvrages historiques en accès gratuit chez leurs éditeurs numériques. Consultation externe : aucune recette de livre n’est validée pour les allergies ou le diabète. Les recommandations anciennes ne remplacent pas les conseils actuels.</p><label for="bookSearch">Chercher un titre, auteur ou thème</label><input id="bookSearch" type="search" placeholder="Escoffier, végétal…"><p id="bookCount" role="status"></p><div id="bookList"></div><h3>Nutrition et index glycémique</h3><p>Un IG bas correspond à une mesure de 55 ou moins sur l’échelle glucose. Une recette associant plusieurs ingrédients n’a pas automatiquement un IG bas. Le filtre Aylina indique une inspiration fondée sur les légumineuses, pas une mesure du plat.</p><p><a href="https://glycemicindex.com/2022/05/the-pulse-of-the-mediterranean-diet/" target="_blank" rel="noopener noreferrer">University of Sydney — légumineuses et IG</a></p><p><a href="https://glycemicindex.com/faqs/" target="_blank" rel="noopener noreferrer">University of Sydney — comprendre IG et CG</a></p><h3>Autres catalogues</h3><p><a href="https://fr.wikibooks.org/wiki/Recettes_de_cuisine" target="_blank" rel="noopener noreferrer">Wikilivres — recettes françaises</a></p><p><a href="https://en.wikibooks.org/wiki/Cookbook:Recipes" target="_blank" rel="noopener noreferrer">Wikibooks — cuisines du monde</a></p><p><a href="https://www.gutenberg.org/ebooks/subject/526" target="_blank" rel="noopener noreferrer">Gutenberg — catalogue cuisine</a></p><h3>Modèles locaux facultatifs</h3><p>Qwen2.5 via Ollama : choix de variantes uniquement, sans garantie médicale. Aucun téléchargement automatique.</p><a href="https://ollama.com/library/qwen2.5" target="_blank" rel="noopener noreferrer">Modèles Qwen2.5</a></section>`);
 const $=id=>document.getElementById(id);
 function render(){const q=foodNormalize($('bookSearch').value);$('bookList').replaceChildren();let n=0;
 for(const [title,author,lang,theme,url] of books){if(!foodNormalize([title,author,lang,theme].join(' ')).includes(q))continue;const card=document.createElement('article');card.className='food-row';const h=document.createElement('h3');h.textContent=title;const p=document.createElement('p');p.textContent=author+' · '+lang+' · '+theme;const a=document.createElement('a');a.textContent='Lire gratuitement';a.href=url;a.target='_blank';a.rel='noopener noreferrer';card.append(h,p,a);$('bookList').append(card);n++;}
 $('bookCount').textContent=n+' ouvrage(s) référencé(s).';}
 $('bookSearch').addEventListener('input',render);render();
})();
