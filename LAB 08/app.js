(function(){
  angular.module('recipeApp', [])
    .controller('RecipeController', ['$window', '$scope', function($window, $scope){
      const vm = this;

    
      vm.recipes = [];               
      vm.form = {};                  
      vm.editIndex = null;           
      vm.viewing = false;            
      vm.viewRecipeData = {};        

      vm.currentPage = 1;
      vm.pageSizes = [4, 6, 8, 12];
      vm.itemsPerPage = 6;
      vm.searchQuery = '';

      const STORAGE_KEY = 'recipes_data_v1';

      vm.load = function(){
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          vm.recipes = raw ? JSON.parse(raw) : [];
        } catch(e){
          console.error('Failed to load from localStorage', e);
          vm.recipes = [];
        }
      };

      vm.saveToStorage = function(){
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(vm.recipes));
        } catch(e) {
          console.error('Failed to save to localStorage', e);
        }
      };

      vm.load();


      vm.parseIngredients = function(ing){
        if(!ing) return [];
        return ing.split(',').map(i => i.trim()).filter(i => i);
      };

      vm.previewIngredients = function(ingArray){
        if(!ingArray) return '';
        if(Array.isArray(ingArray)){
          return ingArray.slice(0,3).join(', ') + (ingArray.length > 3 ? '...' : '');
        }
        return ingArray;
      };

      vm.handleFile = function(files){
        if(!files || !files[0]) return;
        const file = files[0];
        const reader = new FileReader();
        reader.onload = function(e){
          $scope.$apply(function(){
            vm.form.imageData = e.target.result; 
          });
        };
        reader.readAsDataURL(file);
      };

      vm.resetForm = function(){
        vm.form = {};
        vm.editIndex = null;
        const inputs = document.querySelectorAll('input[type="file"]');
        inputs.forEach(i => i.value = '');
        if($scope.recipeForm) {
          $scope.recipeForm.$setPristine();
          $scope.recipeForm.$setUntouched();
        }
      };

      vm.saveRecipe = function(){
        
        if($scope.recipeForm && $scope.recipeForm.$invalid) {
         
          angular.forEach($scope.recipeForm.$error, function(arr){
            arr.forEach(function(field){ field.$setTouched(); });
          });
          return;
        }

        const data = {
          title: (vm.form.title || '').trim(),
          ingredients: vm.parseIngredients(vm.form.ingredients),
          instructions: (vm.form.instructions || '').trim(),
          imageData: vm.form.imageData || ''
        };

        if(!data.title || data.ingredients.length === 0 || !data.instructions){
      
          alert('Please complete required fields.');
          return;
        }

        if(vm.editIndex === null){
       
          vm.recipes.unshift(data); 
        } else {
       
          vm.recipes[vm.editIndex] = data;
        }

        vm.saveToStorage();
        vm.resetForm();
        vm.currentPage = 1;
      };

      vm.startEdit = function(index){
        vm.editIndex = index;
        const r = angular.copy(vm.recipes[index]);
        vm.form.title = r.title;
        vm.form.ingredients = (r.ingredients || []).join(', ');
        vm.form.instructions = r.instructions;
        vm.form.imageData = r.imageData || '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      vm.deleteRecipe = function(index){
        if(!confirm('Delete this recipe?')) return;
        vm.recipes.splice(index, 1);
        vm.saveToStorage();
        const maxPage = vm.pageCount();
        if(vm.currentPage > maxPage) vm.currentPage = maxPage || 1;
      };

      vm.viewRecipe = function(recipe){
        vm.viewRecipeData = angular.copy(recipe);
        vm.viewing = true;
      };

      vm.closeView = function(e){
        vm.viewing = false;
      };

      vm.clearAll = function(){
        if(!confirm('Remove ALL recipes? This action cannot be undone.')) return;
        vm.recipes = [];
        vm.saveToStorage();
        vm.resetForm();
      };

      vm.searchFilter = function(recipe){
        if(!vm.searchQuery) return true;
        const q = vm.searchQuery.toLowerCase();
        if((recipe.title || '').toLowerCase().indexOf(q) !== -1) return true;
        const ings = (recipe.ingredients || []).join(' ').toLowerCase();
        if(ings.indexOf(q) !== -1) return true;
        return false;
      };

      vm.pageCount = function(){
        const filtered = (vm.recipes || []).filter(vm.searchFilter);
        return Math.max(1, Math.ceil(filtered.length / vm.itemsPerPage));
      };

      vm.gotoPage = function(n){
        const p = Math.max(1, Math.min(n, vm.pageCount()));
        vm.currentPage = p;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };
      $scope.$watch(() => vm.recipes, function(){
        vm.saveToStorage();
      }, true);

      $scope.$watch(() => vm.itemsPerPage, function(){
        vm.currentPage = 1;
      });

      if(vm.recipes.length === 0){
        vm.recipes = [
          {
            title: 'Spaghetti Aglio e Olio',
            ingredients: ['spaghetti','garlic','olive oil','red pepper flakes','parsley','salt'],
            instructions: 'Cook spaghetti. In a pan, sauté garlic in olive oil, add pepper flakes, toss pasta and parsley. Serve.',
            imageData: ''
          },
          {
            title: 'Quick Tomato Omelette',
            ingredients: ['eggs','tomato','onion','salt','pepper','oil'],
            instructions: 'Beat eggs, stir in chopped tomato & onion. Fry and fold. Serve hot.',
            imageData: ''
          }
        ];
        vm.saveToStorage();
      }

    }])

    .directive('fileInput', function(){
      return {
        scope: {
          fileInput: '='
        },
        link: function(scope, elem){
          elem.bind('change', function(){
            const files = elem[0].files;
            scope.$apply(function(){
              scope.fileInput = files;
            });
          });
        }
      };
    });
})();
